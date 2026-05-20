import type { CollectionConfig } from "payload";

export const NotificationTemplates: CollectionConfig = {
	slug: "notification-templates",
	labels: {
		singular: "Notification Template",
		plural: "Notification Templates",
	},
	admin: {
		useAsTitle: "name",
		description:
			"Email and SMS templates for automated customer communications",
		defaultColumns: ["name", "type", "trigger", "isActive"],
		group: "Service Management",
	},
	access: {
		read: () => true,
		create: ({ req: { user } }) => Boolean(user),
		update: ({ req: { user } }) => Boolean(user),
		delete: ({ req: { user } }) => Boolean(user),
	},
	hooks: {
		beforeChange: [
			({ data, operation }) => {
				// Auto-generate template code if not provided
				if (operation === "create" && !data.templateCode) {
					const typePrefix = data.type?.substring(0, 3).toUpperCase() || "TMP";
					const triggerPrefix =
						data.trigger?.substring(0, 3).toUpperCase() || "TRG";
					data.templateCode = `${typePrefix}-${triggerPrefix}-${Date.now().toString().slice(-6)}`;
				}

				return data;
			},
		],
	},
	fields: [
		{
			name: "templateCode",
			type: "text",
			label: "Template Code",
			required: true,
			unique: true,
			admin: {
				readOnly: true,
				description: "Auto-generated unique identifier for this template",
			},
		},
		{
			name: "name",
			type: "text",
			label: "Template Name",
			required: true,
			admin: {
				description: "Descriptive name for this notification template",
			},
		},
		{
			name: "description",
			type: "textarea",
			label: "Description",
			admin: {
				description: "Purpose and usage of this template",
			},
		},
		{
			name: "type",
			type: "select",
			label: "Notification Type",
			required: true,
			options: [
				{ label: "Email", value: "email" },
				{ label: "SMS", value: "sms" },
				{ label: "Push Notification", value: "push" },
				{ label: "In-App Notification", value: "in_app" },
			],
			admin: {
				description: "How this notification will be delivered",
			},
		},
		{
			name: "trigger",
			type: "select",
			label: "Trigger Event",
			required: true,
			options: [
				{ label: "Service Order Created", value: "order_created" },
				{ label: "Status Changed", value: "status_changed" },
				{ label: "Estimate Ready", value: "estimate_ready" },
				{ label: "Approval Required", value: "approval_required" },
				{ label: "Work Started", value: "work_started" },
				{ label: "Work Completed", value: "work_completed" },
				{ label: "Ready for Pickup", value: "ready_pickup" },
				{ label: "Delivered", value: "delivered" },
				{ label: "Payment Due", value: "payment_due" },
				{ label: "Payment Received", value: "payment_received" },
				{ label: "Overdue Reminder", value: "overdue_reminder" },
				{ label: "Delayed Service", value: "service_delayed" },
				{ label: "Warranty Expiring", value: "warranty_expiring" },
				{ label: "Customer Feedback Request", value: "feedback_request" },
			],
			admin: {
				description: "When this notification should be sent",
			},
		},
		{
			name: "isActive",
			type: "checkbox",
			label: "Active Template",
			defaultValue: true,
			admin: {
				description: "Whether this template is currently in use",
			},
		},
		{
			name: "priority",
			type: "select",
			label: "Priority Level",
			defaultValue: "normal",
			options: [
				{ label: "Low", value: "low" },
				{ label: "Normal", value: "normal" },
				{ label: "High", value: "high" },
				{ label: "Critical", value: "critical" },
			],
			admin: {
				description: "Priority level for this notification",
			},
		},
		{
			name: "content",
			type: "group",
			label: "Content",
			fields: [
				{
					name: "subject",
					type: "text",
					label: "Subject/Title",
					admin: {
						description:
							"For email: subject line. For SMS/Push: title. Supports variables: {{customerName}}, {{serviceNumber}}, etc.",
					},
				},
				{
					name: "body",
					type: "richText",
					label: "Message Body",
					required: true,
					admin: {
						description:
							"Main content. Use variables like {{customerName}}, {{serviceNumber}}, {{status}}, {{estimatedCost}}, {{completionDate}}",
					},
				},
				{
					name: "footer",
					type: "textarea",
					label: "Footer Text",
					admin: {
						description:
							"Footer message (optional). Often used for contact info or unsubscribe links",
					},
				},
			],
		},
		{
			name: "variables",
			type: "array",
			label: "Available Variables",
			admin: {
				description: "Variables that can be used in this template",
			},
			fields: [
				{
					name: "variable",
					type: "text",
					label: "Variable",
					required: true,
					admin: {
						description: "Variable name (e.g., customerName, serviceNumber)",
					},
				},
				{
					name: "description",
					type: "text",
					label: "Description",
					admin: {
						description: "What this variable represents",
					},
				},
				{
					name: "example",
					type: "text",
					label: "Example Value",
					admin: {
						description: "Example of what this variable might contain",
					},
				},
				{
					name: "required",
					type: "checkbox",
					label: "Required",
					defaultValue: false,
					admin: {
						description: "Whether this variable must be provided",
					},
				},
			],
		},
		{
			name: "conditions",
			type: "group",
			label: "Sending Conditions",
			fields: [
				{
					name: "serviceTypes",
					type: "select",
					label: "Apply to Service Types",
					hasMany: true,
					options: [
						{ label: "All Services", value: "all" },
						{ label: "Repair", value: "repair" },
						{ label: "Diagnosis", value: "diagnosis" },
						{ label: "Buyback", value: "buyback" },
						{ label: "Warranty Service", value: "warranty" },
						{ label: "Maintenance", value: "maintenance" },
						{ label: "Data Recovery", value: "data-recovery" },
						{ label: "Upgrade", value: "upgrade" },
						{ label: "Other", value: "other" },
					],
					admin: {
						description: "Which service types this template applies to",
					},
				},
				{
					name: "customerPreferences",
					type: "select",
					label: "Respect Customer Preferences",
					hasMany: true,
					options: [
						{ label: "Email Notifications", value: "email" },
						{ label: "SMS Notifications", value: "sms" },
						{ label: "Marketing Communications", value: "marketing" },
					],
					admin: {
						description:
							"Only send if customer has opted in to these communication types",
					},
				},
				{
					name: "businessHours",
					type: "checkbox",
					label: "Send Only During Business Hours",
					defaultValue: true,
					admin: {
						description:
							"Whether to queue notifications outside business hours",
					},
				},
				{
					name: "delayMinutes",
					type: "number",
					label: "Delay (Minutes)",
					min: 0,
					max: 1440, // 24 hours
					defaultValue: 0,
					admin: {
						description: "Delay before sending notification (0 = immediate)",
					},
				},
			],
		},
		{
			name: "delivery",
			type: "group",
			label: "Delivery Settings",
			fields: [
				{
					name: "retryAttempts",
					type: "number",
					label: "Retry Attempts",
					min: 0,
					max: 5,
					defaultValue: 3,
					admin: {
						description: "How many times to retry if delivery fails",
					},
				},
				{
					name: "retryInterval",
					type: "number",
					label: "Retry Interval (Minutes)",
					min: 1,
					max: 60,
					defaultValue: 5,
					admin: {
						description: "Minutes to wait between retry attempts",
					},
				},
				{
					name: "expireAfterHours",
					type: "number",
					label: "Expire After (Hours)",
					min: 1,
					max: 168, // 1 week
					defaultValue: 24,
					admin: {
						description: "Stop trying to send after this many hours",
					},
				},
			],
		},
		{
			name: "testing",
			type: "group",
			label: "Testing & Preview",
			fields: [
				{
					name: "testRecipients",
					type: "array",
					label: "Test Recipients",
					admin: {
						description:
							"Email addresses or phone numbers for testing this template",
					},
					fields: [
						{
							name: "type",
							type: "select",
							label: "Type",
							options: [
								{ label: "Email", value: "email" },
								{ label: "SMS", value: "sms" },
							],
						},
						{
							name: "recipient",
							type: "text",
							label: "Recipient",
							required: true,
							admin: {
								description: "Email address or phone number",
							},
						},
					],
				},
				{
					name: "lastTested",
					type: "date",
					label: "Last Tested",
					admin: {
						readOnly: true,
						description: "When this template was last tested",
					},
				},
				{
					name: "testData",
					type: "json",
					label: "Test Data",
					admin: {
						description: "Sample data for testing template variables",
					},
				},
			],
		},
		{
			name: "analytics",
			type: "group",
			label: "Analytics",
			admin: {
				description: "Usage statistics for this template",
			},
			fields: [
				{
					name: "sentCount",
					type: "number",
					label: "Times Sent",
					defaultValue: 0,
					admin: {
						readOnly: true,
					},
				},
				{
					name: "deliveredCount",
					type: "number",
					label: "Successfully Delivered",
					defaultValue: 0,
					admin: {
						readOnly: true,
					},
				},
				{
					name: "failedCount",
					type: "number",
					label: "Failed Deliveries",
					defaultValue: 0,
					admin: {
						readOnly: true,
					},
				},
				{
					name: "lastSent",
					type: "date",
					label: "Last Sent",
					admin: {
						readOnly: true,
					},
				},
			],
		},
		{
			name: "metadata",
			type: "group",
			label: "Metadata",
			fields: [
				{
					name: "createdBy",
					type: "relationship",
					relationTo: "users",
					label: "Created By",
					admin: {
						readOnly: true,
					},
				},
				{
					name: "lastModifiedBy",
					type: "relationship",
					relationTo: "users",
					label: "Last Modified By",
					admin: {
						readOnly: true,
					},
				},
				{
					name: "version",
					type: "text",
					label: "Version",
					defaultValue: "1.0",
					admin: {
						description: "Template version for tracking changes",
					},
				},
				{
					name: "tags",
					type: "select",
					label: "Tags",
					hasMany: true,
					options: [
						{ label: "Customer Communication", value: "customer" },
						{ label: "Internal Notification", value: "internal" },
						{ label: "Marketing", value: "marketing" },
						{ label: "Transactional", value: "transactional" },
						{ label: "Urgent", value: "urgent" },
						{ label: "Automated", value: "automated" },
						{ label: "Manual", value: "manual" },
					],
					admin: {
						description: "Tags for categorizing templates",
					},
				},
			],
		},
	],
	timestamps: true,
};
