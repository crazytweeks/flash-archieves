import type { Payload } from "payload";
import type { NotificationQueue, NotificationTemplate } from "@/payload-types";

// Notification processing service
export class NotificationProcessor {
	private payload: Payload;

	constructor(payload: Payload) {
		this.payload = payload;
	}

	// Process pending notifications in the queue
	async processPendingNotifications(): Promise<void> {
		try {
			// Get pending notifications that are ready to be sent
			const { docs: pendingNotifications } = await this.payload.find({
				collection: "notification-queue",
				where: {
					and: [
						{ status: { equals: "pending" } },
						{ scheduledFor: { less_than_equal: new Date().toISOString() } },
					],
				},
				limit: 50, // Process in batches
				sort: "scheduledFor",
			});

			console.log(
				`Processing ${pendingNotifications.length} pending notifications`,
			);

			for (const notification of pendingNotifications) {
				await this.processNotification(notification as NotificationQueue);
			}
		} catch (error) {
			console.error("Error processing pending notifications:", error);
		}
	}

	// Process a single notification
	async processNotification(notification: NotificationQueue): Promise<void> {
		try {
			// Mark as processing
			await this.payload.update({
				collection: "notification-queue",
				id: notification.id,
				data: {
					status: "processing",
					attemptCount: (notification.attemptCount || 0) + 1,
					lastAttempt: new Date().toISOString(),
				},
			});

			// Get template details
			const template = (await this.payload.findByID({
				collection: "notification-templates",
				id: notification.template as string,
			})) as NotificationTemplate;

			if (!template) {
				await this.markNotificationFailed(
					notification.id,
					"Template not found",
				);
				return;
			}

			// Send notification based on type
			let success = false;
			let errorMessage = "";

			switch (notification.type) {
				case "email":
					success = await this.sendEmail(notification, template);
					break;
				case "sms":
					success = await this.sendSMS(notification, template);
					break;
				case "push":
					success = await this.sendPushNotification(notification, template);
					break;
				default:
					errorMessage = `Unsupported notification type: ${notification.type}`;
			}

			if (success) {
				await this.markNotificationSent(notification.id);
			} else {
				await this.handleNotificationFailure(notification, errorMessage);
			}
		} catch (error) {
			console.error(`Error processing notification ${notification.id}:`, error);
			await this.handleNotificationFailure(
				notification,
				error instanceof Error ? error.message : "Unknown error",
			);
		}
	}

	// Send email notification
	private async sendEmail(
		notification: NotificationQueue,
		template: NotificationTemplate,
	): Promise<boolean> {
		try {
			// Here you would integrate with your email service (SendGrid, AWS SES, etc.)
			console.log(`Sending email to: ${notification.recipient}`);
			console.log(`Subject: ${notification.subject}`);
			console.log(`Content: ${notification.content?.substring(0, 100)}...`);

			// Simulate email sending
			const success = Math.random() > 0.1; // 90% success rate for simulation

			if (success) {
				// Update template analytics
				await this.updateTemplateAnalytics(template.id, "email_sent");
			}

			return success;
		} catch (error) {
			console.error("Error sending email:", error);
			return false;
		}
	}

	// Send SMS notification
	private async sendSMS(
		notification: NotificationQueue,
		template: NotificationTemplate,
	): Promise<boolean> {
		try {
			// Here you would integrate with your SMS service (Twilio, AWS SNS, etc.)
			console.log(`Sending SMS to: ${notification.recipient}`);
			console.log(`Content: ${notification.content?.substring(0, 160)}...`);

			// Simulate SMS sending
			const success = Math.random() > 0.05; // 95% success rate for simulation

			if (success) {
				// Update template analytics
				await this.updateTemplateAnalytics(template.id, "sms_sent");
			}

			return success;
		} catch (error) {
			console.error("Error sending SMS:", error);
			return false;
		}
	}

	// Send push notification
	private async sendPushNotification(
		notification: NotificationQueue,
		template: NotificationTemplate,
	): Promise<boolean> {
		try {
			// Here you would integrate with your push notification service (Firebase, etc.)
			console.log(`Sending push notification to: ${notification.recipient}`);
			console.log(`Content: ${notification.content?.substring(0, 100)}...`);

			// Simulate push notification sending
			const success = Math.random() > 0.02; // 98% success rate for simulation

			if (success) {
				// Update template analytics
				await this.updateTemplateAnalytics(template.id, "push_sent");
			}

			return success;
		} catch (error) {
			console.error("Error sending push notification:", error);
			return false;
		}
	}

	// Mark notification as successfully sent
	private async markNotificationSent(notificationId: string): Promise<void> {
		await this.payload.update({
			collection: "notification-queue",
			id: notificationId,
			data: {
				status: "sent",
				sentAt: new Date().toISOString(),
			},
		});
	}

	// Mark notification as failed
	private async markNotificationFailed(
		notificationId: string,
		errorMessage: string,
	): Promise<void> {
		await this.payload.update({
			collection: "notification-queue",
			id: notificationId,
			data: {
				status: "failed",
				error: errorMessage,
				failedAt: new Date().toISOString(),
			},
		});
	}

	// Handle notification failure with retry logic
	private async handleNotificationFailure(
		notification: NotificationQueue,
		errorMessage: string,
	): Promise<void> {
		const maxRetries = 3;
		const currentAttempts = notification.attemptCount || 0;

		if (currentAttempts >= maxRetries) {
			// Mark as permanently failed
			await this.markNotificationFailed(
				notification.id,
				`Max retries exceeded: ${errorMessage}`,
			);
		} else {
			// Schedule for retry with exponential backoff
			const retryDelay = 2 ** currentAttempts * 5 * 60 * 1000; // 5 min, 10 min, 20 min
			const nextRetry = new Date(Date.now() + retryDelay);

			await this.payload.update({
				collection: "notification-queue",
				id: notification.id,
				data: {
					status: "pending",
					error: errorMessage,
					scheduledFor: nextRetry.toISOString(),
				},
			});

			console.log(
				`Scheduled retry for notification ${notification.id} at ${nextRetry.toISOString()}`,
			);
		}
	}

	// Update template analytics
	private async updateTemplateAnalytics(
		templateId: string,
		eventType: string,
	): Promise<void> {
		try {
			const template = (await this.payload.findByID({
				collection: "notification-templates",
				id: templateId,
			})) as NotificationTemplate;

			if (template?.analytics) {
				const analytics = template.analytics as Record<string, number>;
				analytics[eventType] = (analytics[eventType] || 0) + 1;

				await this.payload.update({
					collection: "notification-templates",
					id: templateId,
					data: {
						analytics,
					},
				});
			}
		} catch (error) {
			console.error("Error updating template analytics:", error);
		}
	}

	// Queue immediate notification
	async queueNotification(data: {
		templateId: string;
		serviceOrderId?: string;
		customerId: string;
		type: "email" | "sms" | "push";
		recipient: string;
		variables?: Record<string, unknown>;
		priority?: "low" | "normal" | "high";
		scheduleFor?: Date;
	}): Promise<string | null> {
		try {
			// Get template
			const template = (await this.payload.findByID({
				collection: "notification-templates",
				id: data.templateId,
			})) as NotificationTemplate;

			if (!template) {
				console.error("Template not found:", data.templateId);
				return null;
			}

			// Process template content with variables
			const variables = data.variables || {};
			const subject = this.processTemplateContent(
				template.content?.subject || "",
				variables,
			);
			const content = this.processTemplateContent(
				JSON.stringify(template.content?.body) || "", // TODO: Fix processTemplate to handle rich text content properly
				variables,
			);

			// Create notification queue entry
			const notification = await this.payload.create({
				collection: "notification-queue",
				data: {
					template: data.templateId,
					serviceOrder: data.serviceOrderId,
					customer: data.customerId,
					type: data.type,
					recipient: data.recipient,
					subject,
					content,
					variables,
					priority: data.priority || "normal",
					status: "pending",
					scheduledFor: (data.scheduleFor || new Date()).toISOString(),
					attemptCount: 0,
				},
			});

			return notification.id;
		} catch (error) {
			console.error("Error queuing notification:", error);
			return null;
		}
	}

	// Process template content with variables
	private processTemplateContent(
		template: string,
		variables: Record<string, unknown>,
	): string {
		let processed = template;

		Object.entries(variables).forEach(([key, value]) => {
			const placeholder = new RegExp(`{{\\s*${key}\\s*}}`, "g");
			processed = processed.replace(placeholder, String(value || ""));
		});

		return processed;
	}

	// Get notification statistics
	async getNotificationStats(days = 7): Promise<Record<string, number>> {
		try {
			const since = new Date();
			since.setDate(since.getDate() - days);

			const { docs: notifications } = await this.payload.find({
				collection: "notification-queue",
				where: {
					createdAt: { greater_than: since.toISOString() },
				},
				limit: 1000,
			});

			const stats = {
				total: notifications.length,
				sent: 0,
				failed: 0,
				pending: 0,
				email: 0,
				sms: 0,
				push: 0,
			};

			notifications.forEach((notification) => {
				const notif = notification as NotificationQueue;
				stats[notif.status as keyof typeof stats]++;
				stats[notif.type as keyof typeof stats]++;
			});

			return stats;
		} catch (error) {
			console.error("Error getting notification stats:", error);
			return {};
		}
	}

	// Clean up old notifications
	async cleanupOldNotifications(daysToKeep = 30): Promise<number> {
		try {
			const cutoffDate = new Date();
			cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

			const { docs: oldNotifications } = await this.payload.find({
				collection: "notification-queue",
				where: {
					and: [
						{ status: { in: ["sent", "failed"] } },
						{ createdAt: { less_than: cutoffDate.toISOString() } },
					],
				},
				limit: 1000,
			});

			let deletedCount = 0;
			for (const notification of oldNotifications) {
				await this.payload.delete({
					collection: "notification-queue",
					id: notification.id,
				});
				deletedCount++;
			}

			console.log(`Cleaned up ${deletedCount} old notifications`);
			return deletedCount;
		} catch (error) {
			console.error("Error cleaning up old notifications:", error);
			return 0;
		}
	}
}

// Utility function to create notification processor
export function createNotificationProcessor(
	payload: Payload,
): NotificationProcessor {
	return new NotificationProcessor(payload);
}

// Background job function for processing notifications
export async function processNotificationQueue(
	payload: Payload,
): Promise<void> {
	const processor = new NotificationProcessor(payload);
	await processor.processPendingNotifications();
}
