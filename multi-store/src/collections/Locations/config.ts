import type { CollectionConfig } from "payload";
import { anyone } from "@/access/anyone";
import { authenticated } from "@/access/authenticated";

export const Locations: CollectionConfig = {
	slug: "locations",
	labels: { singular: "Location", plural: "Locations" },
	access: {
		read: anyone,
		create: authenticated,
		update: authenticated,
		delete: authenticated,
	},
	admin: {
		useAsTitle: "code",
		group: "Inventory",
		defaultColumns: ["warehouse", "code", "updatedAt"],
	},
	fields: [
		{
			name: "warehouse",
			type: "relationship",
			relationTo: "warehouses",
			required: true,
		},
		{ name: "code", type: "text", required: true },
		{ name: "description", type: "text" },
		{
			name: "storeType",
			type: "select",
			label: "Store Type",
			defaultValue: "ready",
			options: [
				{ label: "Ready", value: "ready" },
				{ label: "Testing", value: "testing" },
				{ label: "Repairs", value: "repairs" },
				{ label: "Storage", value: "storage" },
				{ label: "Pending Inward", value: "pending-inward" },
				{ label: "Quarantine", value: "quarantine" },
				{ label: "Returns", value: "returns" },
			],
			admin: {
				description:
					"Classify location purpose; only 'Ready' counts towards website stock",
			},
		},
	],
};
