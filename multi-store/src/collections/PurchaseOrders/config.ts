import type { CollectionConfig } from "payload";
import { anyone } from "@/access/anyone";
import { authenticated } from "@/access/authenticated";

export const PurchaseOrders: CollectionConfig = {
	slug: "purchase-orders",
	labels: { singular: "Purchase Order", plural: "Purchase Orders" },
	admin: {
		useAsTitle: "poNumber",
		group: "Purchasing",
		defaultColumns: ["poNumber", "vendor", "status", "updatedAt"],
	},
	access: {
		read: anyone,
		create: authenticated,
		update: authenticated,
		delete: authenticated,
	},
	fields: [
		{
			name: "poNumber",
			type: "text",
			required: true,
			unique: true,
			hooks: {
				beforeChange: [({ value }) => value?.toUpperCase?.() ?? value],
			},
		},
		{
			name: "vendor",
			type: "relationship",
			relationTo: "vendors",
			required: true,
		},
		{
			name: "orderDate",
			type: "date",
			required: true,
			defaultValue: () => new Date(),
		},
		{ name: "expectedDate", type: "date" },
		{
			name: "status",
			type: "select",
			defaultValue: "open",
			options: [
				{ label: "Open", value: "open" },
				{ label: "Partially Received", value: "partial" },
				{ label: "Closed", value: "closed" },
				{ label: "Cancelled", value: "cancelled" },
			],
		},
		{
			name: "lines",
			type: "array",
			required: true,
			minRows: 1,
			labels: { singular: "Line", plural: "Lines" },
			fields: [
				{
					name: "item",
					type: "relationship",
					relationTo: "items",
					required: true,
				},
				{ name: "description", type: "text" },
				{ name: "quantity", type: "number", required: true, min: 0 },
				{
					name: "inventoryType",
					type: "select",
					defaultValue: "bulk",
					options: [
						{ label: "Serialised", value: "serial" },
						{ label: "Bulk", value: "bulk" },
						{ label: "Other / Non-stock", value: "other" },
					],
				},
				{ name: "uom", type: "relationship", relationTo: "units-of-measure" },
				{ name: "unitPrice", type: "number", min: 0 },
				{ name: "taxRate", type: "relationship", relationTo: "tax-rates" },
				{
					name: "receivedQuantity",
					type: "number",
					min: 0,
					defaultValue: 0,
					admin: { readOnly: true },
				},
				{
					name: "remainingQuantity",
					type: "number",
					min: 0,
					defaultValue: 0,
					admin: { readOnly: true },
				},
			],
		},
		{ name: "notes", type: "textarea" },
	],
};
