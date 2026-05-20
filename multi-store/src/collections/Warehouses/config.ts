import type { CollectionConfig } from "payload";
import { anyone } from "@/access/anyone";
import { authenticated } from "@/access/authenticated";

export const Warehouses: CollectionConfig = {
	slug: "warehouses",

	trash: true,
	labels: { singular: "Warehouse", plural: "Warehouses" },
	access: {
		read: anyone,
		create: authenticated,
		update: authenticated,
		delete: authenticated,
	},
	admin: {
		useAsTitle: "name",
		group: "Inventory",
		defaultColumns: ["name", "code", "updatedAt"],
	},
	fields: [
		{ name: "name", type: "text", required: true },
		{ name: "code", type: "text", required: true, unique: true },
		{
			name: "address",
			type: "group",
			fields: [
				{ name: "line1", type: "text" },
				{ name: "line2", type: "text" },
				{ name: "city", type: "text" },
				{ name: "state", type: "text" },
				{ name: "postalCode", type: "text" },
				{ name: "country", type: "text" },
			],
		},
	],
};
