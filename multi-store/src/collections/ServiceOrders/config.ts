import type { CollectionConfig } from "payload";
import { anyone } from "@/access/anyone";
import { authenticated } from "@/access/authenticated";
import { afterServiceOrderChange } from "./hooks/afterChange";

export const ServiceOrders: CollectionConfig = {
	slug: "service-orders",
	labels: { singular: "Service Order", plural: "Service Orders" },
	admin: {
		useAsTitle: "serviceNumber",
		group: "Service Management",
		defaultColumns: [
			"serviceNumber",
			"customer",
			"status",
			"assignedTo",
			"receivedDate",
			"updatedAt",
		],
		listSearchableFields: ["serviceNumber", "customer", "status"],
	},
	access: {
		read: anyone,
		create: authenticated,
		update: authenticated,
		delete: authenticated,
	},
	hooks: {
		beforeChange: [
			async ({ data, operation }) => {
				if (operation === "create" && !data.serviceNumber) {
					// Generate service number: SRV-YYYYMMDD-XXX
					const today = new Date();
					const dateStr = today.toISOString().slice(0, 10).replace(/-/g, "");
					const randomSuffix = Math.floor(Math.random() * 999)
						.toString()
						.padStart(3, "0");
					data.serviceNumber = `SRV-${dateStr}-${randomSuffix}`;
				}

				if (operation === "create") {
					data.receivedDate = data.receivedDate || new Date();
					data.status = data.status || "received";
				}

				// Set actual completion date when status changes to completed
				if (data.status === "completed" && !data.actualCompletionDate) {
					data.actualCompletionDate = new Date();
				}

				return data;
			},
		],
		afterChange: [afterServiceOrderChange],
	},
	fields: [
		{
			name: "serviceNumber",
			type: "text",
			required: true,
			unique: true,
			admin: {
				readOnly: true,
				description: "Auto-generated service number (SRV-YYYYMMDD-XXX)",
			},
		},
		{
			name: "customer",
			type: "relationship",
			relationTo: "customers",
			required: true,
			admin: {
				description: "Customer who owns the item being serviced",
			},
		},
		{
			name: "serviceType",
			type: "select",
			required: true,
			defaultValue: "repair",
			options: [
				{ label: "Repair", value: "repair" },
				{ label: "Diagnosis", value: "diagnosis" },
				{ label: "Buyback", value: "buyback" },
				{ label: "Warranty Service", value: "warranty" },
				{ label: "Maintenance", value: "maintenance" },
				{ label: "Data Recovery", value: "data-recovery" },
				{ label: "Upgrade", value: "upgrade" },
				{ label: "Other", value: "other" },
			],
		},
		{
			name: "workflow",
			type: "relationship",
			relationTo: "service-workflows",
			label: "Service Workflow",
			admin: {
				description: "Workflow template for this service type (optional)",
			},
		},
		{
			name: "status",
			type: "select",
			required: true,
			defaultValue: "received",
			options: [
				{ label: "Received", value: "received" },
				{ label: "Assigned", value: "assigned" },
				{ label: "In Progress", value: "in-progress" },
				{ label: "Awaiting Estimate", value: "awaiting-estimate" },
				{ label: "Awaiting Approval", value: "awaiting-approval" },
				{ label: "Approved", value: "approved" },
				{ label: "Rejected", value: "rejected" },
				{ label: "In Repair", value: "in-repair" },
				{ label: "Quality Check", value: "quality-check" },
				{ label: "Completed", value: "completed" },
				{ label: "Ready for Pickup", value: "ready-for-pickup" },
				{ label: "Delivered", value: "delivered" },
				{ label: "Returned", value: "returned" },
				{ label: "On Hold", value: "on-hold" },
				{ label: "Cancelled", value: "cancelled" },
			],
			admin: {
				description: "Current status in the service workflow",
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
				{ label: "Urgent", value: "urgent" },
			],
		},
		{
			name: "assignedTo",
			type: "relationship",
			relationTo: "service-users",
			admin: {
				description: "Service technician assigned to this order",
			},
		},
		{
			name: "createdBy",
			type: "relationship",
			relationTo: "users",
			admin: {
				readOnly: true,
				description: "Front desk user who created this service order",
			},
		},
		{
			name: "receivedDate",
			type: "date",
			required: true,
			defaultValue: () => new Date(),
			admin: {
				description: "Date when item was received for service",
			},
		},
		{
			name: "expectedCompletionDate",
			type: "date",
			admin: {
				description: "Estimated completion date",
			},
		},
		{
			name: "actualCompletionDate",
			type: "date",
			admin: {
				readOnly: true,
				description:
					"Actual completion date (auto-set when status changes to completed)",
			},
		},
		{
			name: "estimatedCost",
			type: "number",
			min: 0,
			admin: {
				description: "Estimated repair cost provided to customer",
			},
		},
		{
			name: "approvedAmount",
			type: "number",
			min: 0,
			admin: {
				description: "Amount approved by customer",
			},
		},
		{
			name: "actualAmount",
			type: "number",
			min: 0,
			admin: {
				description: "Final charged amount",
			},
		},
		{
			name: "deviceInfo",
			type: "text",
			admin: {
				description: "Device model, serial number, and identification",
			},
		},
		{
			name: "problemDescription",
			type: "textarea",
			admin: {
				description: "Description of the problem reported by customer",
			},
		},
		{
			name: "customerApprovalLink",
			type: "text",
			admin: {
				readOnly: true,
				description: "Generated secure link for customer approval",
			},
		},
		{
			name: "approvalStatus",
			type: "checkbox",
			defaultValue: false,
			admin: {
				description: "Whether customer has approved the estimate",
			},
		},
		{
			name: "approvalExpiry",
			type: "date",
			admin: {
				description: "When the approval link expires",
			},
		},
		{
			name: "isWarranty",
			type: "checkbox",
			defaultValue: false,
			admin: {
				description: "Whether this is a warranty service",
			},
		},
		{
			name: "warrantyExpiry",
			type: "date",
			admin: {
				condition: (data) => data.isWarranty,
				description: "Warranty expiration date",
			},
		},
		{
			name: "notes",
			type: "textarea",
			admin: {
				description: "Service notes visible to customer",
			},
		},
		{
			name: "internalNotes",
			type: "textarea",
			admin: {
				description: "Internal notes for team use only",
			},
		},
	],
};
