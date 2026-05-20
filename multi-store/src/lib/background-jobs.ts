import config from "@payload-config";
import { BasePayload, getPayload } from "payload";
import { processNotificationQueue } from "@/lib/notification-processor";

// Background job processor for service management tasks
export class BackgroundJobProcessor {
	private isRunning = false;
	private intervalId: NodeJS.Timeout | null = null;

	// Start the background job processor
	start(intervalMinutes = 5): void {
		if (this.isRunning) {
			console.log("Background job processor is already running");
			return;
		}

		this.isRunning = true;
		console.log(
			`Starting background job processor (interval: ${intervalMinutes} minutes)`,
		);

		// Run immediately
		this.runJobs();

		// Schedule periodic runs
		this.intervalId = setInterval(
			() => {
				this.runJobs();
			},
			intervalMinutes * 60 * 1000,
		);
	}

	// Stop the background job processor
	stop(): void {
		if (!this.isRunning) {
			console.log("Background job processor is not running");
			return;
		}

		this.isRunning = false;
		if (this.intervalId) {
			clearInterval(this.intervalId);
			this.intervalId = null;
		}
		console.log("Background job processor stopped");
	}

	// Run all background jobs
	private async runJobs(): Promise<void> {
		try {
			console.log("Running background jobs...");
			const payload = await getPayload({ config });

			// Process notification queue
			await this.processNotifications(Promise.resolve(payload)); // TODO: Fix function signatures to accept BasePayload instead of Promise<BasePayload>

			// Update service order statuses based on time
			await this.updateServiceOrderStatuses(Promise.resolve(payload));

			// Clean up old data
			await this.cleanupOldData(Promise.resolve(payload));

			// Update technician workloads
			await this.updateTechnicianWorkloads(Promise.resolve(payload));

			console.log("Background jobs completed successfully");
		} catch (error) {
			console.error("Error running background jobs:", error);
		}
	}

	// Process pending notifications
	private async processNotifications(
		payload: ReturnType<typeof getPayload>,
	): Promise<void> {
		try {
			console.log("Processing notification queue...");
			await processNotificationQueue(await payload);
		} catch (error) {
			console.error("Error processing notifications:", error);
		}
	}

	// Update service order statuses based on time and conditions
	private async updateServiceOrderStatuses(
		payload: ReturnType<typeof getPayload>,
	): Promise<void> {
		try {
			console.log("Updating service order statuses...");
			const resolvedPayload = await payload;

			// Find service orders that might need status updates
			const { docs: serviceOrders } = await resolvedPayload.find({
				collection: "service-orders",
				where: {
					status: { in: ["in-progress", "awaiting-approval", "approved"] },
				},
				limit: 100,
			});

			for (const serviceOrder of serviceOrders) {
				const updates: Record<string, unknown> = {};

				// Check for approval expiry
				if (
					serviceOrder.status === "awaiting-approval" &&
					serviceOrder.approvalExpiry &&
					new Date(serviceOrder.approvalExpiry) < new Date()
				) {
					updates.status = "on-hold";
					updates.notes = `${serviceOrder.notes || ""}\n\nApproval expired on ${new Date(serviceOrder.approvalExpiry).toLocaleDateString()}`;
				}

				// Check for expected completion date passed
				if (
					serviceOrder.status === "in-progress" &&
					serviceOrder.expectedCompletionDate &&
					new Date(serviceOrder.expectedCompletionDate) < new Date()
				) {
					// Don't auto-change status, but add a note
					updates.internalNotes = `${serviceOrder.internalNotes || ""}\n\nExpected completion date passed: ${new Date(serviceOrder.expectedCompletionDate).toLocaleDateString()}`;
				}

				// Apply updates if any
				if (Object.keys(updates).length > 0) {
					await resolvedPayload.update({
						collection: "service-orders",
						id: serviceOrder.id,
						data: updates,
					});
				}
			}
		} catch (error) {
			console.error("Error updating service order statuses:", error);
		}
	}

	// Clean up old data to prevent database bloat
	private async cleanupOldData(
		payload: ReturnType<typeof getPayload>,
	): Promise<void> {
		try {
			console.log("Cleaning up old data...");
			const resolvedPayload = await payload;

			// Clean up old notification queue entries (older than 30 days)
			const cutoffDate = new Date();
			cutoffDate.setDate(cutoffDate.getDate() - 30);

			const { docs: oldNotifications } = await resolvedPayload.find({
				collection: "notification-queue",
				where: {
					and: [
						{ status: { in: ["sent", "failed"] } },
						{ createdAt: { less_than: cutoffDate.toISOString() } },
					],
				},
				limit: 100,
			});

			let deletedCount = 0;
			for (const notification of oldNotifications) {
				await resolvedPayload.delete({
					collection: "notification-queue",
					id: notification.id,
				});
				deletedCount++;
			}

			if (deletedCount > 0) {
				console.log(`Cleaned up ${deletedCount} old notifications`);
			}

			// Clean up old PDF documents (older than 90 days, only if not linked to active orders)
			const pdfCutoffDate = new Date();
			pdfCutoffDate.setDate(pdfCutoffDate.getDate() - 90);

			const { docs: oldPDFs } = await resolvedPayload.find({
				collection: "pdf-documents",
				where: {
					and: [
						{ status: { equals: "completed" } },
						{ generateDate: { less_than: pdfCutoffDate.toISOString() } },
						{ downloadCount: { less_than: 1 } }, // Never downloaded
					],
				},
				limit: 50,
			});

			let pdfDeletedCount = 0;
			for (const pdf of oldPDFs) {
				// Check if related service order is still active
				if (pdf.serviceOrder) {
					// TODO: Was using invalid field "relatedServiceOrder", corrected to "serviceOrder"
					const serviceOrder = await resolvedPayload.findByID({
						collection: "service-orders",
						id: pdf.serviceOrder as string,
					});

					// Only delete if service order is completed or delivered
					if (
						serviceOrder &&
						["completed", "delivered", "cancelled"].includes(
							serviceOrder.status,
						)
					) {
						await resolvedPayload.delete({
							collection: "pdf-documents",
							id: pdf.id,
						});
						pdfDeletedCount++;
					}
				}
			}

			if (pdfDeletedCount > 0) {
				console.log(`Cleaned up ${pdfDeletedCount} old PDF documents`);
			}
		} catch (error) {
			console.error("Error cleaning up old data:", error);
		}
	}

	// Update technician workloads based on current assignments
	private async updateTechnicianWorkloads(
		payload: ReturnType<typeof getPayload>,
	): Promise<void> {
		try {
			console.log("Updating technician workloads...");
			const resolvedPayload = await payload;

			// Get all active technicians
			const { docs: technicians } = await resolvedPayload.find({
				collection: "service-users",
				where: {
					isActive: { equals: true },
				},
			});

			for (const technician of technicians) {
				// Count active assignments
				const { totalDocs: activeAssignments } = await resolvedPayload.find({
					collection: "service-orders",
					where: {
						and: [
							{ assignedTo: { equals: technician.id } },
							{ status: { not_in: ["completed", "delivered", "cancelled"] } },
						],
					},
					limit: 0, // Only count, don't return docs
				});

				// Update workload if different
				if (technician.currentWorkload !== activeAssignments) {
					await resolvedPayload.update({
						collection: "service-users",
						id: technician.id,
						data: {
							currentWorkload: activeAssignments,
						},
					});
				}
			}
		} catch (error) {
			console.error("Error updating technician workloads:", error);
		}
	}

	// Generate daily reports (could be expanded)
	async generateDailyReports(): Promise<void> {
		try {
			console.log("Generating daily reports...");
			const payload = await getPayload({ config });

			// Get today's statistics
			const today = new Date();
			today.setHours(0, 0, 0, 0);
			const tomorrow = new Date(today);
			tomorrow.setDate(today.getDate() + 1);

			// Service orders received today
			const { totalDocs: ordersToday } = await payload.find({
				collection: "service-orders",
				where: {
					receivedDate: {
						greater_than_equal: today.toISOString(),
						less_than: tomorrow.toISOString(),
					},
				},
				limit: 0,
			});

			// Service orders completed today
			const { totalDocs: completedToday } = await payload.find({
				collection: "service-orders",
				where: {
					and: [
						{ status: { equals: "completed" } },
						{
							actualCompletionDate: {
								greater_than_equal: today.toISOString(),
								less_than: tomorrow.toISOString(),
							},
						},
					],
				},
				limit: 0,
			});

			// Pending approvals
			const { totalDocs: pendingApprovals } = await payload.find({
				collection: "service-orders",
				where: {
					status: { equals: "awaiting-approval" },
				},
				limit: 0,
			});

			// Log daily summary
			console.log(`Daily Report for ${today.toDateString()}:`);
			console.log(`- Orders received: ${ordersToday}`);
			console.log(`- Orders completed: ${completedToday}`);
			console.log(`- Pending approvals: ${pendingApprovals}`);

			// In a real implementation, you might:
			// - Send email reports to managers
			// - Store report data in a reports collection
			// - Generate PDF reports
		} catch (error) {
			console.error("Error generating daily reports:", error);
		}
	}
}

// Singleton instance
let backgroundProcessor: BackgroundJobProcessor | null = null;

// Get or create background processor instance
export function getBackgroundProcessor(): BackgroundJobProcessor {
	if (!backgroundProcessor) {
		backgroundProcessor = new BackgroundJobProcessor();
	}
	return backgroundProcessor;
}

// Start background processing (call this when your app starts)
export function startBackgroundProcessing(intervalMinutes = 5): void {
	const processor = getBackgroundProcessor();
	processor.start(intervalMinutes);
}

// Stop background processing (call this when your app shuts down)
export function stopBackgroundProcessing(): void {
	if (backgroundProcessor) {
		backgroundProcessor.stop();
	}
}
