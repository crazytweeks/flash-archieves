import type { Block } from "payload";

export const ShopFilters: Block = {
	slug: "shop-filters",
	labels: {
		singular: "Shop Filters",
		plural: "Shop Filters",
	},
	interfaceName: "ShopFiltersBlock",
	fields: [
		{
			name: "title",
			type: "text",
			label: "Title",
			defaultValue: "Filter Products",
		},
		{
			name: "showCategories",
			type: "checkbox",
			label: "Show Categories",
			defaultValue: true,
		},
		{
			name: "showBrands",
			type: "checkbox",
			label: "Show Brands",
			defaultValue: true,
		},
		{
			name: "showTags",
			type: "checkbox",
			label: "Show Tags",
			defaultValue: true,
		},
	],
};
