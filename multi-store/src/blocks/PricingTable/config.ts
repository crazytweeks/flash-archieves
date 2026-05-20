import type { Block } from "payload";

export const PricingTableBlock: Block = {
	slug: "pricing-table",
	interfaceName: "PricingTableBlock",
	fields: [
		{ name: "title", type: "text" },
		{ name: "subtitle", type: "text" },
		{
			name: "plans",
			type: "array",
			labels: { singular: "Plan", plural: "Plans" },
			fields: [
				{ name: "name", type: "text", required: true },
				{ name: "price", type: "text", required: true },
				{ name: "period", type: "text", defaultValue: "/mo" },
				{ name: "description", type: "textarea" },
				{ name: "highlight", type: "checkbox", defaultValue: false },
				{ name: "ctaLabel", type: "text", defaultValue: "Get started" },
				{ name: "ctaUrl", type: "text", defaultValue: "/" },
				{
					name: "features",
					type: "array",
					fields: [{ name: "text", type: "text" }],
				},
			],
		},
		{ name: "columns", type: "number", defaultValue: 3, min: 2, max: 4 },
	],
};
