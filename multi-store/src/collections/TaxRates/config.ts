import type { CollectionConfig } from "payload";
import { anyone } from "@/access/anyone";
import { authenticated } from "@/access/authenticated";

export const TaxRates: CollectionConfig = {
	slug: "tax-rates",
	labels: { singular: "Tax Rate", plural: "Tax Rates" },
	access: {
		read: anyone,
		create: authenticated,
		update: authenticated,
		delete: authenticated,
	},
	admin: {
		useAsTitle: "name",
		group: "Inventory",
		defaultColumns: ["name", "rate", "region", "updatedAt"],
	},
	fields: [
		{ name: "name", type: "text", required: true },
		{
			name: "rate",
			type: "number",
			required: true,
			admin: { description: "Percentage (e.g., 18 for 18%)" },
		},
		{ name: "region", type: "text" },
		{ name: "notes", type: "textarea" },
	],
};
