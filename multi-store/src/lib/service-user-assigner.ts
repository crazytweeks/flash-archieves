import type { Payload } from "payload";
import type { ServiceOrder, ServiceUser } from "@/payload-types";

export interface AssignmentStrategy {
	type: "round_robin" | "least_busy" | "skill_match" | "location_based";
	priority: number;
}

export interface WorkloadMetrics {
	userId: string;
	currentWorkload: number;
	maxWorkload: number;
	utilizationPercentage: number;
	averageCompletionTime: number;
	skillMatch: number; // 0-100 percentage of skill match
	locationMatch: boolean;
}

export class ServiceUserAssigner {
	constructor(private payload: Payload) {}

	/**
	 * Find the best service user for a specific service order
	 */
	async findOptimalAssignment(
		orderId: string,
		strategy: AssignmentStrategy = { type: "least_busy", priority: 1 },
	): Promise<{
		success: boolean;
		assignedUser?: string;
		metrics?: WorkloadMetrics;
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

			// Get all active service users
			const { docs: serviceUsers } = await this.payload.find({
				collection: "service-users",
				where: { isActive: { equals: true } },
				limit: 100,
			});

			if (serviceUsers.length === 0) {
				return { success: false, error: "No active service users available" };
			}

			// Calculate metrics for each user
			const userMetrics = await Promise.all(
				serviceUsers.map((user) => this.calculateUserMetrics(user, order)),
			);

			// Filter out users at maximum capacity
			const availableUsers = userMetrics.filter(
				(metrics) => metrics.currentWorkload < metrics.maxWorkload,
			);

			if (availableUsers.length === 0) {
				return {
					success: false,
					error: "All service users are at maximum capacity",
				};
			}

			// Select best user based on strategy
			const selectedUser = this.selectUserByStrategy(availableUsers, strategy);

			if (!selectedUser) {
				return {
					success: false,
					error: "No suitable user found for assignment",
				};
			}

			return {
				success: true,
				assignedUser: selectedUser.userId,
				metrics: selectedUser,
			};
		} catch (error) {
			return {
				success: false,
				error: `Error finding optimal assignment: ${error instanceof Error ? error.message : "Unknown error"}`,
			};
		}
	}

	/**
	 * Balance workload across all service users
	 */
	async balanceWorkload(): Promise<{
		rebalanced: number;
		metrics: WorkloadMetrics[];
	}> {
		try {
			// Get all active service users with their current workloads
			const { docs: serviceUsers } = await this.payload.find({
				collection: "service-users",
				where: { isActive: { equals: true } },
				limit: 100,
			});

			// Calculate current metrics
			const metrics = await Promise.all(
				serviceUsers.map((user) => this.calculateUserMetrics(user)),
			);

			// Find users who are overloaded and underloaded
			const overloadedUsers = metrics.filter(
				(m) => m.utilizationPercentage > 90,
			);
			const underloadedUsers = metrics.filter(
				(m) => m.utilizationPercentage < 50,
			);

			let rebalanced = 0;

			// Reassign some orders from overloaded to underloaded users
			for (const overloaded of overloadedUsers) {
				if (underloadedUsers.length === 0) break;

				const ordersToReassign = Math.floor(
					(overloaded.currentWorkload - overloaded.maxWorkload * 0.8) / 2,
				);

				if (ordersToReassign > 0) {
					const reassigned = await this.reassignOrders(
						overloaded.userId,
						underloadedUsers,
						ordersToReassign,
					);
					rebalanced += reassigned;
				}
			}

			return { rebalanced, metrics };
		} catch (error) {
			console.error("Error balancing workload:", error);
			return { rebalanced: 0, metrics: [] };
		}
	}

	/**
	 * Get detailed workload statistics
	 */
	async getWorkloadStatistics(): Promise<{
		totalUsers: number;
		activeUsers: number;
		totalWorkload: number;
		averageUtilization: number;
		users: WorkloadMetrics[];
	}> {
		try {
			const { docs: serviceUsers } = await this.payload.find({
				collection: "service-users",
				limit: 100,
			});

			const activeUsers = serviceUsers.filter((user) => user.isActive);
			const userMetrics = await Promise.all(
				activeUsers.map((user) => this.calculateUserMetrics(user)),
			);

			const totalWorkload = userMetrics.reduce(
				(sum, metrics) => sum + metrics.currentWorkload,
				0,
			);
			const averageUtilization =
				userMetrics.reduce(
					(sum, metrics) => sum + metrics.utilizationPercentage,
					0,
				) / userMetrics.length;

			return {
				totalUsers: serviceUsers.length,
				activeUsers: activeUsers.length,
				totalWorkload,
				averageUtilization,
				users: userMetrics,
			};
		} catch (error) {
			console.error("Error getting workload statistics:", error);
			return {
				totalUsers: 0,
				activeUsers: 0,
				totalWorkload: 0,
				averageUtilization: 0,
				users: [],
			};
		}
	}

	/**
	 * Calculate metrics for a service user
	 */
	private async calculateUserMetrics(
		user: ServiceUser,
		targetOrder?: ServiceOrder,
	): Promise<WorkloadMetrics> {
		const currentWorkload = user.currentWorkload || 0;
		const maxWorkload = user.maxWorkload || 10;
		const utilizationPercentage = (currentWorkload / maxWorkload) * 100;

		// Calculate skill match if target order is provided
		let skillMatch = 100; // Default to 100% if no specific requirements
		let locationMatch = true; // Default to true if no specific requirements

		if (targetOrder) {
			skillMatch = this.calculateSkillMatch(user, targetOrder);
			locationMatch = this.calculateLocationMatch(user, targetOrder);
		}

		return {
			userId: user.id,
			currentWorkload,
			maxWorkload,
			utilizationPercentage,
			averageCompletionTime: user.averageCompletionTime || 0,
			skillMatch,
			locationMatch,
		};
	}

	/**
	 * Calculate skill match percentage
	 */
	private calculateSkillMatch(user: ServiceUser, order: ServiceOrder): number {
		if (!user.specializations || user.specializations.length === 0) {
			return 50; // Default skill level if no specializations defined
		}

		// Basic skill matching based on service type
		const serviceTypeSkillMap: Record<string, string[]> = {
			repair: ["laptops", "desktops", "mobiles", "components"],
			diagnosis: ["diagnostics", "software"],
			"data-recovery": ["data-recovery"],
			upgrade: ["components", "software"],
			maintenance: ["software", "diagnostics"],
		};

		const requiredSkills = serviceTypeSkillMap[order.serviceType] || [];
		if (requiredSkills.length === 0) return 100; // No specific skills required

		const matchedSkills = user.specializations.filter((skill) =>
			requiredSkills.includes(skill),
		);

		return (matchedSkills.length / requiredSkills.length) * 100;
	}

	/**
	 * Calculate location match
	 */
	private calculateLocationMatch(
		_user: ServiceUser,
		_order: ServiceOrder,
	): boolean {
		// For now, assume all users can handle all orders
		// This would be enhanced with actual location logic
		return true;
	}

	/**
	 * Select user based on assignment strategy
	 */
	private selectUserByStrategy(
		metrics: WorkloadMetrics[],
		strategy: AssignmentStrategy,
	): WorkloadMetrics | null {
		if (metrics.length === 0) return null;

		switch (strategy.type) {
			case "least_busy":
				return metrics.reduce((best, current) =>
					current.utilizationPercentage < best.utilizationPercentage
						? current
						: best,
				);

			case "skill_match":
				// Sort by skill match, then by workload
				return metrics.sort((a, b) => {
					if (b.skillMatch !== a.skillMatch) return b.skillMatch - a.skillMatch;
					return a.utilizationPercentage - b.utilizationPercentage;
				})[0];

			case "round_robin":
				// Simple round robin - select user with least recent assignment
				// For now, just use least busy
				return metrics.reduce((best, current) =>
					current.currentWorkload < best.currentWorkload ? current : best,
				);

			case "location_based": {
				// Prioritize location match, then workload
				const locationMatches = metrics.filter((m) => m.locationMatch);
				if (locationMatches.length > 0) {
					return locationMatches.reduce((best, current) =>
						current.utilizationPercentage < best.utilizationPercentage
							? current
							: best,
					);
				}
				return metrics.reduce((best, current) =>
					current.utilizationPercentage < best.utilizationPercentage
						? current
						: best,
				);
			}

			default:
				return metrics[0];
		}
	}

	/**
	 * Reassign orders from overloaded to underloaded users
	 */
	private async reassignOrders(
		fromUserId: string,
		toUsers: WorkloadMetrics[],
		count: number,
	): Promise<number> {
		try {
			// Find orders assigned to the overloaded user that can be reassigned
			const { docs: orders } = await this.payload.find({
				collection: "service-orders",
				where: {
					and: [
						{ assignedTo: { equals: fromUserId } },
						{ status: { not_equals: "in-progress" } },
						{ status: { not_equals: "in-repair" } },
						{ status: { not_equals: "completed" } },
					],
				},
				limit: count,
			});

			let reassigned = 0;

			for (const order of orders) {
				if (reassigned >= count || toUsers.length === 0) break;

				// Select the least busy user from available users
				const targetUser = toUsers.reduce((best, current) =>
					current.utilizationPercentage < best.utilizationPercentage
						? current
						: best,
				);

				// Reassign the order
				await this.payload.update({
					collection: "service-orders",
					id: order.id,
					data: {
						assignedTo: targetUser.userId,
					},
				});

				// Update workload counts
				const fromUser = await this.payload.findByID({
					collection: "service-users",
					id: fromUserId,
				});

				if (fromUser) {
					await this.payload.update({
						collection: "service-users",
						id: fromUserId,
						data: {
							currentWorkload: Math.max(0, (fromUser.currentWorkload || 0) - 1),
						},
					});
				}

				const toUser = await this.payload.findByID({
					collection: "service-users",
					id: targetUser.userId,
				});

				if (toUser) {
					await this.payload.update({
						collection: "service-users",
						id: targetUser.userId,
						data: {
							currentWorkload: (toUser.currentWorkload || 0) + 1,
						},
					});
				}

				// Update target user metrics for next iteration
				targetUser.currentWorkload += 1;
				targetUser.utilizationPercentage =
					(targetUser.currentWorkload / targetUser.maxWorkload) * 100;

				reassigned++;
			}

			return reassigned;
		} catch (error) {
			console.error("Error reassigning orders:", error);
			return 0;
		}
	}
}

// Export singleton instance
export const serviceUserAssigner = {
	getInstance: (payload: Payload) => new ServiceUserAssigner(payload),
};
