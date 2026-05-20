import type { CollectionConfig } from "payload";

export const ServiceWorkflows: CollectionConfig = {
	slug: "service-workflows",
	labels: {
		singular: "Service Workflow",
		plural: "Service Workflows",
	},
	admin: {
		useAsTitle: "name",
		description: "Configure business workflows for different service types",
		defaultColumns: ["name", "serviceType", "isActive", "estimatedDuration"],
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
				// Auto-generate workflow code if not provided
				if (operation === "create" && !data.workflowCode) {
					const servicePrefix =
						data.serviceType?.substring(0, 3).toUpperCase() || "SRV";
					data.workflowCode = `WF-${servicePrefix}-${Date.now().toString().slice(-6)}`;
				}

				// Validate step sequence
				if (data.steps && Array.isArray(data.steps)) {
					data.steps = data.steps.map((step, index) => ({
						...step,
						stepOrder: index + 1,
					}));
				}

				return data;
			},
		],
	},
	fields: [
		{
			name: "workflowCode",
			type: "text",
			label: "Workflow Code",
			required: true,
			unique: true,
			admin: {
				readOnly: true,
				description: "Auto-generated unique identifier for this workflow",
			},
		},
		{
			name: "name",
			type: "text",
			label: "Workflow Name",
			required: true,
			admin: {
				description: "Descriptive name for this service workflow",
			},
		},
		{
			name: "description",
			type: "textarea",
			label: "Description",
			admin: {
				description:
					"Detailed description of when and how to use this workflow",
			},
		},
		{
			name: "serviceType",
			type: "select",
			label: "Service Type",
			required: true,
			options: [
				{ label: "Electronics Repair", value: "electronics" },
				{ label: "Mobile/Phone Repair", value: "mobile" },
				{ label: "Computer/Laptop Repair", value: "computer" },
				{ label: "Appliance Repair", value: "appliance" },
				{ label: "Automotive Service", value: "automotive" },
				{ label: "Jewelry Repair", value: "jewelry" },
				{ label: "Watch Repair", value: "watch" },
				{ label: "Shoe Repair", value: "shoe" },
				{ label: "Tailoring/Clothing", value: "clothing" },
				{ label: "Furniture Repair", value: "furniture" },
				{ label: "General Maintenance", value: "maintenance" },
				{ label: "Custom Service", value: "custom" },
			],
			admin: {
				description: "Type of service this workflow applies to",
			},
		},
		{
			name: "isActive",
			type: "checkbox",
			label: "Active Workflow",
			defaultValue: true,
			admin: {
				description: "Whether this workflow is currently in use",
			},
		},
		{
			name: "estimatedDuration",
			type: "group",
			label: "Estimated Duration",
			fields: [
				{
					name: "minHours",
					type: "number",
					label: "Minimum Hours",
					min: 0,
					admin: {
						step: 0.5,
						description: "Minimum time expected for this workflow",
					},
				},
				{
					name: "maxHours",
					type: "number",
					label: "Maximum Hours",
					min: 0,
					admin: {
						step: 0.5,
						description: "Maximum time expected for this workflow",
					},
				},
			],
		},
		{
			name: "steps",
			type: "array",
			label: "Workflow Steps",
			required: true,
			minRows: 1,
			admin: {
				description: "Define the sequence of steps in this workflow",
			},
			fields: [
				{
					name: "stepOrder",
					type: "number",
					label: "Step Order",
					required: true,
					admin: {
						readOnly: true,
						description: "Auto-calculated based on position",
					},
				},
				{
					name: "stepName",
					type: "text",
					label: "Step Name",
					required: true,
					admin: {
						description: "Brief name for this step",
					},
				},
				{
					name: "stepDescription",
					type: "textarea",
					label: "Step Description",
					admin: {
						description: "Detailed instructions for this step",
					},
				},
				{
					name: "estimatedTime",
					type: "number",
					label: "Estimated Time (Hours)",
					min: 0,
					admin: {
						step: 0.25,
						description: "Expected time to complete this step",
					},
				},
				{
					name: "requiredSkills",
					type: "select",
					label: "Required Skills",
					hasMany: true,
					options: [
						{ label: "Basic Troubleshooting", value: "basic_troubleshooting" },
						{ label: "Component Replacement", value: "component_replacement" },
						{ label: "Soldering", value: "soldering" },
						{ label: "Software Installation", value: "software_installation" },
						{ label: "Hardware Assembly", value: "hardware_assembly" },
						{ label: "Diagnostic Tools", value: "diagnostic_tools" },
						{ label: "Circuit Analysis", value: "circuit_analysis" },
						{ label: "Data Recovery", value: "data_recovery" },
						{ label: "Screen Replacement", value: "screen_replacement" },
						{ label: "Battery Service", value: "battery_service" },
						{ label: "Cleaning/Maintenance", value: "cleaning_maintenance" },
						{ label: "Quality Testing", value: "quality_testing" },
						{
							label: "Customer Communication",
							value: "customer_communication",
						},
						{ label: "Documentation", value: "documentation" },
						{ label: "Specialized Tools", value: "specialized_tools" },
					],
					admin: {
						description: "Skills required to complete this step",
					},
				},
				{
					name: "isCustomerApprovalRequired",
					type: "checkbox",
					label: "Customer Approval Required",
					defaultValue: false,
					admin: {
						description:
							"Whether this step requires customer approval before proceeding",
					},
				},
				{
					name: "canSkip",
					type: "checkbox",
					label: "Can Skip Step",
					defaultValue: false,
					admin: {
						description: "Whether this step can be skipped if not applicable",
					},
				},
				{
					name: "nextStepConditions",
					type: "array",
					label: "Next Step Conditions",
					admin: {
						description: "Define conditional branching to different steps",
					},
					fields: [
						{
							name: "condition",
							type: "text",
							label: "Condition",
							required: true,
							admin: {
								description:
									"Condition that determines the next step (e.g., 'If repair successful')",
							},
						},
						{
							name: "nextStepOrder",
							type: "number",
							label: "Next Step Order",
							min: 1,
							admin: {
								description: "Step order to proceed to if condition is met",
							},
						},
						{
							name: "action",
							type: "select",
							label: "Action",
							options: [
								{ label: "Continue to Next Step", value: "continue" },
								{ label: "Skip to Specific Step", value: "skip_to" },
								{ label: "Complete Workflow", value: "complete" },
								{
									label: "Request Customer Approval",
									value: "customer_approval",
								},
								{ label: "Escalate to Supervisor", value: "escalate" },
							],
						},
					],
				},
			],
		},
		{
			name: "requiredTools",
			type: "array",
			label: "Required Tools & Equipment",
			admin: {
				description: "Tools and equipment needed for this workflow",
			},
			fields: [
				{
					name: "toolName",
					type: "text",
					label: "Tool/Equipment Name",
					required: true,
				},
				{
					name: "isRequired",
					type: "checkbox",
					label: "Required",
					defaultValue: true,
					admin: {
						description: "Whether this tool is absolutely required",
					},
				},
				{
					name: "alternativeTool",
					type: "text",
					label: "Alternative Tool",
					admin: {
						description:
							"Alternative tool that can be used if primary is not available",
					},
				},
			],
		},
		{
			name: "checklistItems",
			type: "array",
			label: "Quality Checklist",
			admin: {
				description: "Quality assurance checklist for this workflow",
			},
			fields: [
				{
					name: "checkItem",
					type: "text",
					label: "Check Item",
					required: true,
					admin: {
						description: "Item to verify during quality check",
					},
				},
				{
					name: "isCritical",
					type: "checkbox",
					label: "Critical Check",
					defaultValue: false,
					admin: {
						description: "Whether this check is critical for completion",
					},
				},
			],
		},
		{
			name: "notifications",
			type: "group",
			label: "Notification Settings",
			fields: [
				{
					name: "notifyCustomerOnStart",
					type: "checkbox",
					label: "Notify Customer on Start",
					defaultValue: true,
				},
				{
					name: "notifyCustomerOnCompletion",
					type: "checkbox",
					label: "Notify Customer on Completion",
					defaultValue: true,
				},
				{
					name: "notifyOnDelay",
					type: "checkbox",
					label: "Notify on Delay",
					defaultValue: true,
					admin: {
						description: "Send notification if workflow exceeds estimated time",
					},
				},
				{
					name: "reminderIntervalHours",
					type: "number",
					label: "Reminder Interval (Hours)",
					min: 1,
					max: 168, // 1 week
					defaultValue: 24,
					admin: {
						description: "How often to send reminder notifications",
					},
				},
			],
		},
		{
			name: "costingRules",
			type: "group",
			label: "Costing Rules",
			fields: [
				{
					name: "baseCost",
					type: "number",
					label: "Base Cost",
					min: 0,
					admin: {
						step: 0.01,
						description: "Base cost for this workflow type",
					},
				},
				{
					name: "hourlyRate",
					type: "number",
					label: "Hourly Rate",
					min: 0,
					admin: {
						step: 0.01,
						description: "Rate per hour for labor",
					},
				},
				{
					name: "allowCustomPricing",
					type: "checkbox",
					label: "Allow Custom Pricing",
					defaultValue: true,
					admin: {
						description:
							"Whether technicians can adjust pricing for this workflow",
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
						description: "Workflow version for tracking changes",
					},
				},
				{
					name: "tags",
					type: "select",
					label: "Tags",
					hasMany: true,
					options: [
						{ label: "Standard", value: "standard" },
						{ label: "Express", value: "express" },
						{ label: "Complex", value: "complex" },
						{ label: "Warranty", value: "warranty" },
						{ label: "Insurance", value: "insurance" },
						{ label: "Emergency", value: "emergency" },
						{ label: "Diagnostic", value: "diagnostic" },
						{ label: "Preventive", value: "preventive" },
					],
					admin: {
						description: "Tags for categorizing workflows",
					},
				},
			],
		},
	],
	timestamps: true,
};
