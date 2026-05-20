import type { CollectionConfig } from "payload";
import { anyone } from "@/access/anyone";
import { authenticated } from "@/access/authenticated";

export const Customers: CollectionConfig = {
	slug: "customers",
	labels: { singular: "Customer", plural: "Customers" },
	admin: {
		useAsTitle: "name",
		group: "Service Management",
		defaultColumns: [
			"name",
			"email",
			"phone",
			"customerType",
			"currentBalance",
			"isActive",
		],
	},
	access: {
		read: anyone,
		create: authenticated,
		update: authenticated,
		delete: authenticated,
	},
	hooks: {
		afterChange: [
			async ({ doc, operation }) => {
				if (operation === "update") {
					// TODO: Update related service orders if contact info changes
					console.log(`Customer updated: ${doc.name}`);
				}
			},
		],
	},
	fields: [
		{
			name: "name",
			type: "text",
			required: true,
			admin: {
				description: "Customer full name or business name",
			},
		},
		{
			name: "email",
			type: "email",
			required: true,
			admin: {
				description: "Primary email for notifications and communication",
			},
		},
		{
			name: "phone",
			type: "text",
			required: true,
			admin: {
				description: "Primary contact phone number",
			},
		},
		{
			name: "alternatePhone",
			type: "text",
			admin: {
				description: "Secondary contact number",
			},
		},
		{
			name: "customerType",
			type: "select",
			required: true,
			defaultValue: "individual",
			options: [
				{ label: "Individual", value: "individual" },
				{ label: "Small Business", value: "business" },
				{ label: "Corporate", value: "corporate" },
				{ label: "Government", value: "government" },
				{ label: "Educational", value: "educational" },
				{ label: "Non-Profit", value: "non-profit" },
			],
			admin: {
				description: "Type of customer for pricing and service levels",
			},
		},
		{
			name: "address",
			type: "group",
			fields: [
				{
					name: "line1",
					type: "text",
					admin: {
						description: "Street address line 1",
					},
				},
				{
					name: "line2",
					type: "text",
					admin: {
						description: "Street address line 2 (optional)",
					},
				},
				{
					type: "row",
					fields: [
						{
							name: "city",
							type: "text",
							admin: { width: "33%" },
						},
						{
							name: "state",
							type: "text",
							admin: { width: "33%" },
						},
						{
							name: "zipCode",
							type: "text",
							admin: { width: "33%" },
						},
					],
				},
				{
					name: "country",
					type: "text",
					defaultValue: "India",
				},
			],
			admin: {
				description: "Customer address information",
			},
		},
		{
			name: "taxId",
			type: "text",
			admin: {
				condition: (data) => data.customerType !== "individual",
				description: "GST/Tax ID for business customers",
			},
		},
		{
			name: "preferredContact",
			type: "select",
			defaultValue: "email",
			options: [
				{ label: "Email", value: "email" },
				{ label: "SMS", value: "sms" },
				{ label: "Phone Call", value: "phone" },
				{ label: "WhatsApp", value: "whatsapp" },
			],
			admin: {
				description: "Preferred method of communication",
			},
		},
		{
			name: "creditLimit",
			type: "number",
			defaultValue: 0,
			min: 0,
			admin: {
				description: "Maximum credit limit for services",
			},
		},
		{
			name: "currentBalance",
			type: "number",
			defaultValue: 0,
			admin: {
				readOnly: true,
				description: "Current outstanding balance (auto-calculated)",
			},
		},
		{
			name: "isActive",
			type: "checkbox",
			defaultValue: true,
			admin: {
				description: "Whether customer is active",
			},
		},
		{
			name: "notes",
			type: "textarea",
			admin: {
				description: "Additional notes about the customer",
			},
		},
		{
			name: "communicationPreferences",
			type: "group",
			fields: [
				{
					name: "serviceUpdates",
					type: "checkbox",
					defaultValue: true,
					admin: {
						description: "Receive service status updates",
					},
				},
				{
					name: "promotionalEmails",
					type: "checkbox",
					defaultValue: false,
					admin: {
						description: "Receive promotional emails and offers",
					},
				},
				{
					name: "smsNotifications",
					type: "checkbox",
					defaultValue: true,
					admin: {
						description: "Receive SMS notifications",
					},
				},
				{
					name: "whatsappNotifications",
					type: "checkbox",
					defaultValue: false,
					admin: {
						description: "Receive WhatsApp notifications",
					},
				},
			],
			admin: {
				description: "Communication and notification preferences",
			},
		},
		{
			name: "emergencyContact",
			type: "group",
			fields: [
				{
					name: "name",
					type: "text",
				},
				{
					name: "relationship",
					type: "text",
				},
				{
					name: "phone",
					type: "text",
				},
				{
					name: "email",
					type: "email",
				},
			],
			admin: {
				description: "Emergency contact information",
			},
		},
		{
			name: "businessDetails",
			type: "group",
			fields: [
				{
					name: "companyName",
					type: "text",
				},
				{
					name: "industry",
					type: "select",
					options: [
						{ label: "Information Technology", value: "it" },
						{ label: "Healthcare", value: "healthcare" },
						{ label: "Education", value: "education" },
						{ label: "Finance", value: "finance" },
						{ label: "Retail", value: "retail" },
						{ label: "Manufacturing", value: "manufacturing" },
						{ label: "Construction", value: "construction" },
						{ label: "Real Estate", value: "real-estate" },
						{ label: "Legal Services", value: "legal" },
						{ label: "Consulting", value: "consulting" },
						{ label: "Other", value: "other" },
					],
				},
				{
					name: "employeeCount",
					type: "select",
					options: [
						{ label: "1-10", value: "1-10" },
						{ label: "11-50", value: "11-50" },
						{ label: "51-200", value: "51-200" },
						{ label: "201-500", value: "201-500" },
						{ label: "500+", value: "500+" },
					],
				},
				{
					name: "contactPerson",
					type: "text",
				},
				{
					name: "designation",
					type: "text",
				},
			],
			admin: {
				condition: (data) => data.customerType !== "individual",
				description: "Business-specific information",
			},
		},
		{
			name: "serviceHistory",
			type: "ui",
			admin: {
				components: {
					// Field: () => null, // TODO: Implement service history component
				},
				// description: "Service history will be displayed here",
			},
		},
		{
			name: "totalServicesCompleted",
			type: "number",
			defaultValue: 0,
			admin: {
				readOnly: true,
				description: "Total number of services completed (auto-calculated)",
			},
		},
		{
			name: "averageServiceValue",
			type: "number",
			admin: {
				readOnly: true,
				description: "Average service value (auto-calculated)",
			},
		},
		{
			name: "lastServiceDate",
			type: "date",
			admin: {
				readOnly: true,
				description: "Date of last service (auto-calculated)",
			},
		},
		{
			name: "customerSince",
			type: "date",
			admin: {
				readOnly: true,
				description: "Date when customer was first created",
			},
		},
	],
};
