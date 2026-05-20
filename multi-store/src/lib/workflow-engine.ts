import type { Payload } from "payload";
import type { ServiceOrder, ServiceWorkflow, User } from "@/payload-types";

export interface WorkflowTransition {
	from: ServiceOrder["status"];
	to: ServiceOrder["status"];
	requiredRole?: string;
	conditions?: (order: ServiceOrder) => boolean;
	autoAssign?: boolean;
	notifyCustomer?: boolean;
	escalationHours?: number;
}

export interface WorkflowValidationResult {
	isValid: boolean;
	errors: string[];
	warnings: string[];
}

export class WorkflowEngine {
	constructor(private payload: Payload) {}

	/**
	 * Validate if a status transition is allowed for a service order
	 */
	async validateStatusTransition(
		orderId: string,
		fromStatus: ServiceOrder["status"],
		toStatus: ServiceOrder["status"],
		userId?: string,
	): Promise<WorkflowValidationResult> {
		const result: WorkflowValidationResult = {
			isValid: true,
			errors: [],
			warnings: [],
		};

		try {
			// Get the service order and its workflow
			const order = await this.payload.findByID({
				collection: "service-orders",
				id: orderId,
			});

			if (!order.workflow) {
				result.errors.push("Service order has no assigned workflow");
				result.isValid = false;
				return result;
			}

			const workflow = await this.payload.findByID({
				collection: "service-workflows",
				id: order.workflow as string,
			});

			if (!workflow) {
				result.errors.push("Invalid workflow assigned to service order");
				result.isValid = false;
				return result;
			}

			// Get allowed transitions from workflow
			const allowedTransitions = this.getAllowedTransitions(workflow);
			const transition = allowedTransitions.find(
				(t) => t.from === fromStatus && t.to === toStatus,
			);

			if (!transition) {
				result.errors.push(
					`Transition from '${fromStatus}' to '${toStatus}' is not allowed in this workflow`,
				);
				result.isValid = false;
				return result;
			}

			// Check role requirements
			if (transition.requiredRole && userId) {
				const user = await this.payload.findByID({
					collection: "users",
					id: userId,
				});

				if (!user || !this.hasRequiredRole(user, transition.requiredRole)) {
					result.errors.push(
						`User does not have required role '${transition.requiredRole}' for this transition`,
					);
					result.isValid = false;
				}
			}

			// Check custom conditions
			if (transition.conditions && !transition.conditions(order)) {
				result.errors.push("Custom transition conditions not met");
				result.isValid = false;
			}

			// Add warnings for important transitions
			if (toStatus === "completed" && !order.actualCompletionDate) {
				result.warnings.push(
					"Completing order without completion details may affect customer satisfaction",
				);
			}

			if (toStatus === "cancelled" && order.status !== "received") {
				result.warnings.push(
					"Cancelling an order in progress may require additional cleanup",
				);
			}
		} catch (error) {
			result.errors.push(
				`Error validating transition: ${error instanceof Error ? error.message : "Unknown error"}`,
			);
			result.isValid = false;
		}

		return result;
	}

	/**
	 * Execute a status transition with all required side effects
	 */
	async executeStatusTransition(
		orderId: string,
		toStatus: ServiceOrder["status"],
		userId?: string,
		notes?: string,
	): Promise<{ success: boolean; order?: ServiceOrder; errors: string[] }> {
		try {
			const order = await this.payload.findByID({
				collection: "service-orders",
				id: orderId,
			});

			const validation = await this.validateStatusTransition(
				orderId,
				order.status,
				toStatus,
				userId,
			);

			if (!validation.isValid) {
				return {
					success: false,
					errors: validation.errors,
				};
			}

			// Update the order status
			const updatedOrder = await this.payload.update({
				collection: "service-orders",
				id: orderId,
				data: {
					status: toStatus,
					...(notes && {
						internalNotes:
							`${order.internalNotes || ""}\n[${new Date().toISOString()}] Status changed to ${toStatus}: ${notes}`.trim(),
					}),
				},
			});

			// Execute workflow-specific side effects
			await this.executeTransitionSideEffects(
				updatedOrder,
				order.status,
				toStatus,
			);

			return {
				success: true,
				order: updatedOrder,
				errors: [],
			};
		} catch (error) {
			return {
				success: false,
				errors: [
					`Error executing transition: ${error instanceof Error ? error.message : "Unknown error"}`,
				],
			};
		}
	}

	/**
	 * Auto-assign service user based on workload and skills
	 */
	async autoAssignServiceUser(
		orderId: string,
	): Promise<{ success: boolean; assignedUser?: string; error?: string }> {
		try {
			const order = await this.payload.findByID({
				collection: "service-orders",
				id: orderId,
			});

			if (!order.workflow) {
				return { success: false, error: "No workflow assigned to order" };
			}

			const workflow = await this.payload.findByID({
				collection: "service-workflows",
				id: order.workflow as string,
			});

			if (!workflow) {
				return { success: false, error: "Invalid workflow" };
			}

			// Get required skills from workflow steps
			const requiredSkills =
				workflow.steps
					?.flatMap((step) => step.requiredSkills || [])
					.filter((skill, index, array) => array.indexOf(skill) === index) ||
				[];

			// Find available service users
			const { docs: serviceUsers } = await this.payload.find({
				collection: "service-users",
				where: {
					and: [
						{ isActive: { equals: true } },
						...(requiredSkills.length > 0
							? [
									{
										specializations: {
											in: requiredSkills,
										},
									},
								]
							: []),
					],
				},
				sort: "currentWorkload", // Lower workload = less busy
				limit: 10,
			});

			if (serviceUsers.length === 0) {
				return {
					success: false,
					error: "No available service users with required skills",
				};
			}

			// Find user with lowest workload who isn't at max capacity
			const availableUser = serviceUsers.find(
				(user) => (user.currentWorkload || 0) < (user.maxWorkload || 10),
			);

			if (!availableUser) {
				return {
					success: false,
					error: "All service users are at maximum capacity",
				};
			}

			// Update the order with assigned user
			await this.payload.update({
				collection: "service-orders",
				id: orderId,
				data: {
					assignedTo: availableUser.id,
				},
			});

			// Update user workload
			await this.payload.update({
				collection: "service-users",
				id: availableUser.id,
				data: {
					currentWorkload: (availableUser.currentWorkload || 0) + 1,
				},
			});

			return { success: true, assignedUser: availableUser.id };
		} catch (error) {
			return {
				success: false,
				error: `Error in auto-assignment: ${error instanceof Error ? error.message : "Unknown error"}`,
			};
		}
	}

	/**
	 * Generate secure approval link for customer
	 */
	async generateApprovalLink(
		orderId: string,
		type: "estimate" | "completion",
	): Promise<{
		success: boolean;
		link?: string;
		token?: string;
		error?: string;
	}> {
		try {
			const order = await this.payload.findByID({
				collection: "service-orders",
				id: orderId,
			});

			// Generate secure token (valid for 72 hours)
			const token = this.generateSecureToken();

			// For now, store in internal notes since approval token fields don't exist yet
			const approvalInfo = `Approval Token: ${token}, Type: ${type}, Expires: ${new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString()}`;

			await this.payload.update({
				collection: "service-orders",
				id: orderId,
				data: {
					internalNotes: (order.internalNotes || "") + "\n" + approvalInfo,
				},
			});

			// Generate approval link
			const baseUrl =
				process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
			const link = `${baseUrl}/customer/approval/${order.serviceNumber}/${token}`;

			return { success: true, link, token };
		} catch (error) {
			return {
				success: false,
				error: `Error generating approval link: ${error instanceof Error ? error.message : "Unknown error"}`,
			};
		}
	}

	/**
	 * Check for orders requiring escalation
	 */
	async checkEscalations(): Promise<void> {
		try {
			const { docs: orders } = await this.payload.find({
				collection: "service-orders",
				where: {
					and: [
						{ status: { not_equals: "completed" } },
						{ status: { not_equals: "cancelled" } },
						{ status: { not_equals: "delivered" } },
					],
				},
			});

			for (const order of orders) {
				const escalationHours = 24; // Default escalation time
				const createdAt = new Date(order.createdAt);
				const hoursElapsed =
					(Date.now() - createdAt.getTime()) / (1000 * 60 * 60);

				if (hoursElapsed > escalationHours) {
					// Log escalation (in a real system, you'd send notifications here)
					console.log(
						`Order ${order.serviceNumber} requires escalation after ${Math.floor(hoursElapsed)} hours`,
					);
				}
			}
		} catch (error) {
			console.error("Error checking escalations:", error);
		}
	}

	/**
	 * Get allowed transitions for a workflow
	 */
	private getAllowedTransitions(
		_workflow: ServiceWorkflow,
	): WorkflowTransition[] {
		// Define standard transitions based on actual ServiceOrder status values
		const transitions: WorkflowTransition[] = [
			{
				from: "received",
				to: "assigned",
				autoAssign: true,
				notifyCustomer: true,
			},
			{
				from: "assigned",
				to: "in-progress",
				notifyCustomer: true,
			},
			{
				from: "in-progress",
				to: "awaiting-estimate",
				notifyCustomer: true,
			},
			{
				from: "awaiting-estimate",
				to: "awaiting-approval",
				notifyCustomer: true,
				escalationHours: 48,
			},
			{
				from: "awaiting-approval",
				to: "approved",
				notifyCustomer: true,
			},
			{
				from: "awaiting-approval",
				to: "rejected",
				notifyCustomer: true,
			},
			{
				from: "approved",
				to: "in-repair",
				notifyCustomer: true,
			},
			{
				from: "in-repair",
				to: "quality-check",
				requiredRole: "technician",
				notifyCustomer: false,
			},
			{
				from: "quality-check",
				to: "completed",
				requiredRole: "technician",
				notifyCustomer: true,
			},
			{
				from: "completed",
				to: "ready-for-pickup",
				notifyCustomer: true,
			},
			{
				from: "ready-for-pickup",
				to: "delivered",
				notifyCustomer: true,
			},
			{
				from: "received",
				to: "cancelled",
				notifyCustomer: true,
			},
			{
				from: "assigned",
				to: "on-hold",
				notifyCustomer: true,
			},
			{
				from: "on-hold",
				to: "assigned",
				notifyCustomer: true,
			},
		];

		// Note: Removed dynamic workflow step transitions as ServiceWorkflow steps
		// don't have status fields in the current schema. This would need to be
		// implemented if workflow steps are enhanced to include status mapping.

		return transitions;
	}

	/**
	 * Check if user has required role
	 */
	private hasRequiredRole(user: User, requiredRole: string): boolean {
		// Check user roles (simplified - extend based on your auth system)
		return (
			user.role === "admin" ||
			user.role === "super-admin" ||
			user.role === requiredRole
		);
	}

	/**
	 * Execute side effects for transitions (removing unused parameter)
	 */
	private async executeTransitionSideEffects(
		order: ServiceOrder,
		_fromStatus: ServiceOrder["status"],
		toStatus: ServiceOrder["status"],
	): Promise<void> {
		// Auto-assign when starting work
		if (toStatus === "in-progress" && !order.assignedTo) {
			await this.autoAssignServiceUser(order.id);
		}

		// Generate approval link for estimates
		if (toStatus === "awaiting-approval") {
			await this.generateApprovalLink(order.id, "estimate");
		}

		// Update expected completion date
		if (toStatus === "in-progress" && order.workflow) {
			const workflow = await this.payload.findByID({
				collection: "service-workflows",
				id: order.workflow as string,
			});

			if (workflow?.estimatedDuration?.maxHours) {
				const completionDate = new Date();
				completionDate.setHours(
					completionDate.getHours() + workflow.estimatedDuration.maxHours,
				);

				await this.payload.update({
					collection: "service-orders",
					id: order.id,
					data: {
						expectedCompletionDate: completionDate.toISOString(),
					},
				});
			}
		}
	}

	/**
	 * Generate secure token for approvals
	 */
	private generateSecureToken(): string {
		return (
			Math.random().toString(36).substring(2) +
			Math.random().toString(36).substring(2)
		);
	}
}

// Export singleton instance
export const workflowEngine = {
	getInstance: (payload: Payload) => new WorkflowEngine(payload),
};
