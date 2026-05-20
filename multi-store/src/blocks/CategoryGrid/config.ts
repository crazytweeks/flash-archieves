import type { Block } from "payload";

export const CategoryGridBlock: Block = {
	slug: "category-grid",
	interfaceName: "CategoryGridBlockProps",
	fields: [
		{ name: "title", type: "text" },
		{ name: "subtitle", type: "text" },
		{
			name: "items",
			type: "array",
			labels: { singular: "Category", plural: "Categories" },
			fields: [
				{ name: "label", type: "text", required: true },
				{ name: "image", type: "text", label: "Image URL" },
				{ name: "url", type: "text", required: true },
				{ name: "count", type: "number", label: "Items Count" },
			],
		},
		{ name: "columns", type: "number", defaultValue: 3, min: 2, max: 4 },
	],
};
