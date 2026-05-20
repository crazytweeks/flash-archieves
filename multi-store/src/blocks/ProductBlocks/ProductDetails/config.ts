import type { Block } from "payload";

export const ProductDetails: Block = {
	slug: "product-details",
	labels: {
		singular: "Product Details",
		plural: "Product Details",
	},
	fields: [
		{
			name: "showPrice",
			type: "checkbox",
			label: "Show Price",
			defaultValue: true,
		},
		{
			name: "showStock",
			type: "checkbox",
			label: "Show Stock",
			defaultValue: true,
		},
		{
			name: "showBrand",
			type: "checkbox",
			label: "Show Brand",
			defaultValue: true,
		},
	],
};

export default ProductDetails;
