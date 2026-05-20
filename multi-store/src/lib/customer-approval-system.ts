import type { Payload } from "payload";
import type { Customer, ServiceOrder } from "@/payload-types";

export interface ApprovalRequest {
	orderId: string;
	serviceNumber: string;
	type: "estimate" | "completion" | "additional_work";
	amount?: number;
	description: string;
	customerEmail: string;
	token: string;
	expiresAt: Date;
}

export interface ApprovalResponse {
	approved: boolean;
	notes?: string;
	signedBy?: string;
	signedAt: Date;
}

export class CustomerApprovalSystem {
	constructor(private payload: Payload) {}

	/**
	 * Request customer approval for estimate or additional work
	 */
	async requestApproval(
		orderId: string,
		type: ApprovalRequest["type"],
		amount?: number,
		description?: string,
	): Promise<{
		success: boolean;
		token?: string;
		link?: string;
		error?: string;
	}> {
		try {
			const order = await this.payload.findByID({
				collection: "service-orders",
				id: orderId,
			});

			if (!order) {
				return { success: false, error: "Service order not found" };
			}

			// Get customer information
			const customer = await this.payload.findByID({
				collection: "customers",
				id: order.customer as string,
			});

			if (!customer) {
				return { success: false, error: "Customer not found" };
			}

			// Generate secure approval token
			const token = this.generateApprovalToken();
			const expiresAt = new Date();
			expiresAt.setHours(expiresAt.getHours() + 72); // 72 hour expiry

			// Store approval request in order notes for now
			// In a real system, this would be in a dedicated approvals table
			const approvalInfo = {
				token,
				type,
				amount,
				description: description || `${type} approval required`,
				expiresAt: expiresAt.toISOString(),
				status: "pending",
			};

			await this.payload.update({
				collection: "service-orders",
				id: orderId,
				data: {
					internalNotes:
						(order.internalNotes || "") +
						"\n" +
						`APPROVAL_REQUEST: ${JSON.stringify(approvalInfo)}`,
					status: type === "estimate" ? "awaiting-approval" : order.status,
				},
			});

			// Generate approval link
			const baseUrl =
				process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
			const link = `${baseUrl}/customer/approve/${order.serviceNumber}/${token}`;

			// Send approval email (would integrate with notification system)
			await this.sendApprovalNotification(
				order,
				customer,
				link,
				type,
				amount,
				description,
			);

			return {
				success: true,
				token,
				link,
			};
		} catch (error) {
			return {
				success: false,
				error: `Error requesting approval: ${error instanceof Error ? error.message : "Unknown error"}`,
			};
		}
	}

	/**
	 * Process customer approval response
	 */
	async processApprovalResponse(
		serviceNumber: string,
		token: string,
		response: Omit<ApprovalResponse, "signedAt">,
	): Promise<{ success: boolean; order?: ServiceOrder; error?: string }> {
		try {
			// Find service order by service number
			const { docs: orders } = await this.payload.find({
				collection: "service-orders",
				where: { serviceNumber: { equals: serviceNumber } },
				limit: 1,
			});

			if (orders.length === 0) {
				return { success: false, error: "Service order not found" };
			}

			const order = orders[0];

			// Validate approval token
			const validation = this.validateApprovalToken(order, token);
			if (!validation.isValid) {
				return { success: false, error: validation.error };
			}

			// Update order with approval response
			const updatedOrder = await this.payload.update({
				collection: "service-orders",
				id: order.id,
				data: {
					status: response.approved ? "approved" : "rejected",
					internalNotes:
						(order.internalNotes || "") +
						"\n" +
						`APPROVAL_RESPONSE: ${JSON.stringify({
							...response,
							signedAt: new Date().toISOString(),
						})}` +
						(response.notes ? `\nCustomer Notes: ${response.notes}` : ""),
				},
			});

			// Send confirmation notification
			await this.sendApprovalConfirmation(updatedOrder, response.approved);

			return {
				success: true,
				order: updatedOrder,
			};
		} catch (error) {
			return {
				success: false,
				error: `Error processing approval: ${error instanceof Error ? error.message : "Unknown error"}`,
			};
		}
	}

	/**
	 * Get approval status for a service order
	 */
	async getApprovalStatus(serviceNumber: string): Promise<{
		success: boolean;
		status?: "pending" | "approved" | "rejected" | "expired" | "not_required";
		details?: {
			message?: string;
			request?: ApprovalRequest;
			response?: ApprovalResponse;
		};
		error?: string;
	}> {
		try {
			const { docs: orders } = await this.payload.find({
				collection: "service-orders",
				where: { serviceNumber: { equals: serviceNumber } },
				limit: 1,
			});

			if (orders.length === 0) {
				return { success: false, error: "Service order not found" };
			}

			const order = orders[0];

			// Extract approval info from internal notes
			const approvalRequests = this.extractApprovalRequests(order);

			if (approvalRequests.length === 0) {
				return {
					success: true,
					status: "not_required",
					details: { message: "No approval required for this order" },
				};
			}

			// Get the most recent approval request
			const latestRequest = approvalRequests[approvalRequests.length - 1];
			const responses = this.extractApprovalResponses(order);
			const latestResponse = responses[responses.length - 1];

			// Determine status
			let status: "pending" | "approved" | "rejected" | "expired" = "pending";

			if (latestResponse) {
				status = latestResponse.approved ? "approved" : "rejected";
			} else if (new Date() > new Date(latestRequest.expiresAt ?? "")) {
				status = "expired";
			}

			return {
				success: true,
				status,
				details: {
					request: latestRequest as ApprovalRequest,
					response: latestResponse as ApprovalResponse,
				},
			};
		} catch (error) {
			return {
				success: false,
				error: `Error getting approval status: ${error instanceof Error ? error.message : "Unknown error"}`,
			};
		}
	}

	/**
	 * Extend approval expiry time
	 */
	async extendApprovalExpiry(
		serviceNumber: string,
		additionalHours: number = 24,
	): Promise<{ success: boolean; newExpiry?: Date; error?: string }> {
		try {
			const { docs: orders } = await this.payload.find({
				collection: "service-orders",
				where: { serviceNumber: { equals: serviceNumber } },
				limit: 1,
			});

			if (orders.length === 0) {
				return { success: false, error: "Service order not found" };
			}

			const order = orders[0];
			const approvalRequests = this.extractApprovalRequests(order);

			if (approvalRequests.length === 0) {
				return { success: false, error: "No approval request found" };
			}

			// Update the latest request with new expiry
			const latestRequest = approvalRequests[approvalRequests.length - 1];
			const newExpiry = new Date(latestRequest.expiresAt ?? "");
			newExpiry.setHours(newExpiry.getHours() + additionalHours);

			latestRequest.expiresAt = new Date(newExpiry.toISOString());

			// Update order notes
			const updatedNotes =
				order.internalNotes?.replace(
					`APPROVAL_REQUEST: ${JSON.stringify(approvalRequests[approvalRequests.length - 1])}`,
					`APPROVAL_REQUEST: ${JSON.stringify(latestRequest)}`,
				) || "";

			await this.payload.update({
				collection: "service-orders",
				id: order.id,
				data: {
					internalNotes: updatedNotes,
				},
			});

			return {
				success: true,
				newExpiry,
			};
		} catch (error) {
			return {
				success: false,
				error: `Error extending approval expiry: ${error instanceof Error ? error.message : "Unknown error"}`,
			};
		}
	}

	/**
	 * Generate secure approval token
	 */
	private generateApprovalToken(): string {
		return (
			Math.random().toString(36).substring(2) +
			Math.random().toString(36).substring(2) +
			Date.now().toString(36)
		);
	}

	/**
	 * Validate approval token
	 */
	private validateApprovalToken(
		order: ServiceOrder,
		token: string,
	): { isValid: boolean; error?: string } {
		const approvalRequests = this.extractApprovalRequests(order);

		if (approvalRequests.length === 0) {
			return { isValid: false, error: "No approval request found" };
		}

		const request = approvalRequests.find((req) => req.token === token);
		if (!request) {
			return { isValid: false, error: "Invalid approval token" };
		}

		if (new Date() > new Date(request.expiresAt ?? "")) {
			return { isValid: false, error: "Approval token has expired" };
		}

		return { isValid: true };
	}

	/**
	 * Extract approval requests from order notes
	 */
	private extractApprovalRequests(
		order: ServiceOrder,
	): Partial<ApprovalRequest>[] {
		if (!order.internalNotes) return [];

		const requests: Partial<ApprovalRequest>[] = [];
		const lines = order.internalNotes.split("\n");

		for (const line of lines) {
			if (line.startsWith("APPROVAL_REQUEST: ")) {
				try {
					const request = JSON.parse(line.replace("APPROVAL_REQUEST: ", ""));
					requests.push(request);
				} catch {
					// Skip invalid JSON
				}
			}
		}

		return requests;
	}

	/**
	 * Extract approval responses from order notes
	 */
	private extractApprovalResponses(
		order: ServiceOrder,
	): Partial<ApprovalResponse>[] {
		if (!order.internalNotes) return [];

		const responses: Partial<ApprovalResponse>[] = [];
		const lines = order.internalNotes.split("\n");

		for (const line of lines) {
			if (line.startsWith("APPROVAL_RESPONSE: ")) {
				try {
					const response = JSON.parse(line.replace("APPROVAL_RESPONSE: ", ""));
					responses.push(response);
				} catch {
					// Skip invalid JSON
				}
			}
		}

		return responses;
	}

	/**
	 * Send approval notification to customer
	 */
	private async sendApprovalNotification(
		order: ServiceOrder,
		customer: Customer,
		link: string,
		type: string,
		amount?: number,
		description?: string,
	): Promise<void> {
		try {
			// Find appropriate notification template
			const { docs: templates } = await this.payload.find({
				collection: "notification-templates",
				where: {
					and: [
						{ isActive: { equals: true } },
						{ trigger: { equals: "approval_required" } },
					],
				},
			});

			if (templates.length === 0) {
				console.log("No approval notification template found");
				return;
			}

			const template = templates[0];

			// Queue notification
			await this.payload.create({
				collection: "notification-queue",
				data: {
					template: template.id,
					serviceOrder: order.id,
					customer: customer.id,
					type: "email",
					recipient: customer.email,
					status: "pending",
					scheduledFor: new Date().toISOString(),
					variables: {
						customerName: customer.name,
						serviceNumber: order.serviceNumber,
						approvalType: type,
						amount: amount?.toString() || "N/A",
						description: description || `${type} approval required`,
						approvalLink: link,
					},
				},
			});
		} catch (error) {
			console.error("Error sending approval notification:", error);
		}
	}

	/**
	 * Send approval confirmation
	 */
	private async sendApprovalConfirmation(
		order: ServiceOrder,
		approved: boolean,
	): Promise<void> {
		try {
			const trigger = approved ? "approval_confirmed" : "approval_rejected";

			const { docs: templates } = await this.payload.find({
				collection: "notification-templates",
				where: {
					and: [
						{ isActive: { equals: true } },
						{ trigger: { equals: trigger } },
					],
				},
			});

			if (templates.length === 0) return;

			const template = templates[0];
			const customer = await this.payload.findByID({
				collection: "customers",
				id: order.customer as string,
			});

			if (!customer) return;

			await this.payload.create({
				collection: "notification-queue",
				data: {
					template: template.id,
					serviceOrder: order.id,
					customer: customer.id,
					type: "email",
					recipient: customer.email,
					status: "pending",
					scheduledFor: new Date().toISOString(),
					variables: {
						customerName: customer.name,
						serviceNumber: order.serviceNumber,
						approvalStatus: approved ? "Approved" : "Rejected",
					},
				},
			});
		} catch (error) {
			console.error("Error sending approval confirmation:", error);
		}
	}
}

// Export singleton instance
export const customerApprovalSystem = {
	getInstance: (payload: Payload) => new CustomerApprovalSystem(payload),
};
