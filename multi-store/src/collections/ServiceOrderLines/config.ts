import type { CollectionConfig } from "payload";
import { anyone } from "@/access/anyone";
import { authenticated } from "@/access/authenticated";

export const ServiceOrderLines: CollectionConfig = {
	slug: "service-order-lines",
	labels: { singular: "Service Order Line", plural: "Service Order Lines" },
	admin: {
		useAsTitle: "item",
		group: "Service Management",
		defaultColumns: [
			"serviceOrder",
			"item",
			"quantity",
			"completionStatus",
			"estimatedCost",
		],
		hidden: true, // Managed through ServiceOrders interface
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
					// TODO: Update parent service order totals when line items change
					console.log(
						`Service line item updated for order: ${doc.serviceOrder}`,
					);
				}
			},
		],
	},
	fields: [
		{
			name: "serviceOrder",
			type: "relationship",
			relationTo: "service-orders",
			required: true,
			admin: {
				description: "Parent service order",
			},
		},
		{
			name: "item",
			type: "relationship",
			relationTo: "items",
			required: true,
			admin: {
				description: "Item being serviced",
			},
		},
		{
			name: "quantity",
			type: "number",
			required: true,
			defaultValue: 1,
			min: 1,
			admin: {
				description: "Quantity of this item (usually 1 for repairs)",
			},
		},
		{
			name: "serialNumber",
			type: "text",
			admin: {
				description: "Serial number for unique identification",
			},
		},
		{
			name: "batchNumber",
			type: "text",
			admin: {
				description: "Batch number for batch tracking",
			},
		},
		{
			name: "condition",
			type: "select",
			defaultValue: "unknown",
			options: [
				{ label: "Working", value: "working" },
				{ label: "Damaged", value: "damaged" },
				{ label: "Broken", value: "broken" },
				{ label: "Unknown", value: "unknown" },
				{ label: "For Disposal", value: "disposal" },
			],
			admin: {
				description: "Initial condition when received",
			},
		},
		{
			name: "issueDescription",
			type: "textarea",
			required: true,
			admin: {
				description: "Customer reported problem or service requirement",
			},
		},
		{
			name: "diagnosisNotes",
			type: "textarea",
			admin: {
				description: "Technician's diagnostic findings",
			},
		},
		{
			name: "recommendedAction",
			type: "select",
			options: [
				{ label: "Repair", value: "repair" },
				{ label: "Replace", value: "replace" },
				{ label: "Refurbish", value: "refurbish" },
				{ label: "Data Recovery", value: "data-recovery" },
				{ label: "Upgrade", value: "upgrade" },
				{ label: "Clean Only", value: "clean" },
				{ label: "No Action Needed", value: "no-action" },
				{ label: "Scrap/Dispose", value: "scrap" },
			],
			admin: {
				description: "Recommended action after diagnosis",
			},
		},
		{
			name: "estimatedCost",
			type: "number",
			min: 0,
			admin: {
				description: "Estimated cost for this line item",
			},
		},
		{
			name: "actualCost",
			type: "number",
			min: 0,
			admin: {
				description: "Actual cost charged for this line item",
			},
		},
		{
			name: "estimatedHours",
			type: "number",
			min: 0,
			admin: {
				description: "Estimated labor hours required",
			},
		},
		{
			name: "actualHours",
			type: "number",
			min: 0,
			admin: {
				description: "Actual labor hours spent",
			},
		},
		{
			name: "completionStatus",
			type: "select",
			defaultValue: "pending",
			options: [
				{ label: "Pending", value: "pending" },
				{ label: "In Progress", value: "in-progress" },
				{ label: "Completed", value: "completed" },
				{ label: "On Hold", value: "on-hold" },
				{ label: "Cancelled", value: "cancelled" },
				{ label: "Waiting for Parts", value: "waiting-parts" },
			],
			admin: {
				description: "Completion status for this specific item",
			},
		},
		{
			name: "partsRequired",
			type: "array",
			fields: [
				{
					name: "part",
					type: "relationship",
					relationTo: "items",
					required: true,
				},
				{
					name: "quantity",
					type: "number",
					required: true,
					min: 1,
				},
				{
					name: "cost",
					type: "number",
					min: 0,
				},
				{
					name: "status",
					type: "select",
					defaultValue: "required",
					options: [
						{ label: "Required", value: "required" },
						{ label: "Ordered", value: "ordered" },
						{ label: "Available", value: "available" },
						{ label: "Used", value: "used" },
					],
				},
			],
			admin: {
				description: "Parts required for this repair",
			},
		},
		{
			name: "partsUsed",
			type: "array",
			fields: [
				{
					name: "part",
					type: "relationship",
					relationTo: "items",
					required: true,
				},
				{
					name: "quantity",
					type: "number",
					required: true,
					min: 1,
				},
				{
					name: "cost",
					type: "number",
					min: 0,
				},
				{
					name: "serialNumber",
					type: "text",
				},
			],
			admin: {
				description: "Parts actually used in the repair",
			},
		},
		{
			name: "workLog",
			type: "array",
			fields: [
				{
					name: "date",
					type: "date",
					required: true,
					defaultValue: () => new Date(),
				},
				{
					name: "technician",
					type: "relationship",
					relationTo: "service-users",
					required: true,
				},
				{
					name: "hoursWorked",
					type: "number",
					min: 0,
				},
				{
					name: "workDescription",
					type: "textarea",
					required: true,
				},
				{
					name: "status",
					type: "select",
					options: [
						{ label: "Started", value: "started" },
						{ label: "In Progress", value: "progress" },
						{ label: "Completed", value: "completed" },
						{ label: "Blocked", value: "blocked" },
						{ label: "Testing", value: "testing" },
					],
				},
			],
			admin: {
				description: "Work log entries for this item",
			},
		},
	],
};
