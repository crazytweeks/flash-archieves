import type { CollectionConfig } from "payload";
import { authenticated } from "@/access/authenticated";

export const NotificationQueue: CollectionConfig = {
	slug: "notification-queue",
	labels: { singular: "Notification Queue", plural: "Notification Queue" },
	admin: {
		useAsTitle: "subject",
		group: "Service Management",
		defaultColumns: [
			"type",
			"recipient",
			"subject",
			"status",
			"scheduledFor",
			"createdAt",
		],
		listSearchableFields: ["recipient", "subject", "status"],
	},
	access: {
		read: authenticated,
		create: authenticated,
		update: authenticated,
		delete: authenticated,
	},
	fields: [
		{
			name: "template",
			type: "relationship",
			relationTo: "notification-templates" as const,
			required: true,
			admin: {
				description: "Notification template used for this message",
			},
		},
		{
			name: "serviceOrder",
			type: "relationship",
			relationTo: "service-orders" as const,
			admin: {
				description: "Related service order (if applicable)",
			},
		},
		{
			name: "customer",
			type: "relationship",
			relationTo: "customers" as const,
			required: true,
			admin: {
				description: "Customer receiving the notification",
			},
		},
		{
			name: "type",
			type: "select",
			required: true,
			options: [
				{ label: "Email", value: "email" },
				{ label: "SMS", value: "sms" },
				{ label: "Push Notification", value: "push" },
			],
			admin: {
				description: "Delivery method for the notification",
			},
		},
		{
			name: "recipient",
			type: "text",
			required: true,
			admin: {
				description: "Email address or phone number for delivery",
			},
		},
		{
			name: "subject",
			type: "text",
			admin: {
				description: "Message subject line (for email)",
			},
		},
		{
			name: "content",
			type: "textarea",
			admin: {
				description: "Processed message content with variables substituted",
			},
		},
		{
			name: "variables",
			type: "json",
			admin: {
				description: "Variables used for template processing",
			},
		},
		{
			name: "status",
			type: "select",
			required: true,
			defaultValue: "pending",
			options: [
				{ label: "Pending", value: "pending" },
				{ label: "Processing", value: "processing" },
				{ label: "Sent", value: "sent" },
				{ label: "Failed", value: "failed" },
			],
			admin: {
				description: "Current delivery status",
			},
		},
		{
			name: "priority",
			type: "select",
			defaultValue: "normal",
			options: [
				{ label: "Low", value: "low" },
				{ label: "Normal", value: "normal" },
				{ label: "High", value: "high" },
			],
			admin: {
				description: "Delivery priority level",
			},
		},
		{
			name: "scheduledFor",
			type: "date",
			required: true,
			defaultValue: () => new Date(),
			admin: {
				description: "When this notification should be sent",
			},
		},
		{
			name: "sentAt",
			type: "date",
			admin: {
				readOnly: true,
				description: "When the notification was successfully sent",
			},
		},
		{
			name: "failedAt",
			type: "date",
			admin: {
				readOnly: true,
				description: "When the notification failed to send",
			},
		},
		{
			name: "attemptCount",
			type: "number",
			defaultValue: 0,
			admin: {
				readOnly: true,
				description: "Number of delivery attempts made",
			},
		},
		{
			name: "lastAttempt",
			type: "date",
			admin: {
				readOnly: true,
				description: "Timestamp of last delivery attempt",
			},
		},
		{
			name: "error",
			type: "textarea",
			admin: {
				readOnly: true,
				description: "Error message if delivery failed",
			},
		},
		{
			name: "provider",
			type: "text",
			admin: {
				description: "Delivery service provider used (SendGrid, Twilio, etc.)",
			},
		},
		{
			name: "providerMessageId",
			type: "text",
			admin: {
				readOnly: true,
				description: "Message ID from the delivery provider",
			},
		},
		{
			name: "deliveryReport",
			type: "json",
			admin: {
				readOnly: true,
				description: "Delivery report data from provider",
			},
		},
	],
};
