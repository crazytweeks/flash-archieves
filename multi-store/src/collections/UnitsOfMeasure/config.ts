import type { CollectionConfig } from "payload";
import { anyone } from "@/access/anyone";
import { authenticated } from "@/access/authenticated";

export const UnitsOfMeasure: CollectionConfig = {
	slug: "units-of-measure",
	labels: { singular: "Unit of Measure", plural: "Units of Measure" },
	access: {
		read: anyone,
		create: authenticated,
		update: authenticated,
		delete: authenticated,
	},
	admin: {
		useAsTitle: "name",
		group: "Inventory",
		defaultColumns: ["name", "code", "isBase", "conversionToBase", "updatedAt"],
	},
	fields: [
		{ name: "name", type: "text", required: true },
		{ name: "code", type: "text", required: true, unique: true },
		{
			name: "isBase",
			type: "checkbox",
			defaultValue: false,
			admin: { description: "Marks this UOM as the base unit for its type" },
		},
		{
			name: "conversionToBase",
			type: "number",
			required: false,
			admin: {
				description:
					"Multiplier to convert this unit to its base unit (1 for base)",
			},
		},
		{
			name: "unitType",
			type: "select",
			required: false,
			options: [
				{ label: "Quantity", value: "qty" },
				{ label: "Length", value: "length" },
				{ label: "Weight", value: "weight" },
				{ label: "Volume", value: "volume" },
			],
		},
	],
};
