import type { Block } from "payload";

export const RelatedProducts: Block = {
	slug: "related-products",
	labels: {
		singular: "Related Products",
		plural: "Related Products",
	},
	fields: [
		{
			name: "title",
			type: "text",
			label: "Section Title",
			defaultValue: "Related Products",
		},
		{
			name: "limit",
			type: "number",
			label: "Max Products",
			defaultValue: 4,
			min: 1,
			max: 12,
		},
	],
};

export default RelatedProducts;
