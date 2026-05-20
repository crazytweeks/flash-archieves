import type { CollectionConfig } from "payload";
import { authenticated } from "@/access/authenticated";

export const StockLedger: CollectionConfig = {
	slug: "stock-ledger",

	trash: true,
	dbName: "stock-ledger",
	labels: { singular: "Stock Ledger", plural: "Stock Ledger" },
	admin: {
		useAsTitle: "sourceRef",
		group: "Inventory",
		defaultColumns: [
			"date",
			"item",
			"warehouse",
			"location",
			"quantity",
			"source",
		],
	},
	access: {
		read: authenticated,
		create: authenticated,
		update: authenticated,
		delete: authenticated,
	},
	fields: [
		{
			name: "date",
			type: "date",
			required: true,
			defaultValue: () => new Date(),
		},
		{ name: "item", type: "relationship", relationTo: "items", required: true },
		{
			name: "warehouse",
			type: "relationship",
			relationTo: "warehouses",
			required: true,
		},
		{ name: "location", type: "relationship", relationTo: "locations" },
		{ name: "quantity", type: "number", required: true },
		{ name: "uom", type: "relationship", relationTo: "units-of-measure" },
		{
			name: "direction",
			type: "select",
			required: true,
			options: [
				{ label: "In", value: "in" },
				{ label: "Out", value: "out" },
			],
			defaultValue: "in",
		},
		{
			name: "source",
			type: "select",
			options: [
				{ label: "GRN", value: "grn" },
				{ label: "Adjustment", value: "adjustment" },
				{ label: "Transfer", value: "transfer" },
				{ label: "Shipment", value: "shipment" },
				{ label: "Other", value: "other" },
			],
		},
		{ name: "sourceRef", type: "text" },
		{ name: "batch", type: "text" },
		{ name: "serial", type: "text" },
	],
};
