import type { Block } from "payload";

export const FeaturesBlock: Block = {
	slug: "features",
	interfaceName: "FeaturesBlockProps",

	labels: {
		plural: "Features",
		singular: "Feature",
	},
	fields: [
		{ name: "title", type: "text" },
		{ name: "subtitle", type: "text" },
		{
			name: "items",
			type: "array",
			fields: [
				{ name: "icon", type: "text" },
				{ name: "title", type: "text", required: true },
				{ name: "description", type: "textarea" },
			],
		},
		{ name: "columns", type: "number", defaultValue: 3 },
	],
};
