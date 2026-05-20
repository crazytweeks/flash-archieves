import type { Block } from "payload";

export const ShopProductGrid: Block = {
	slug: "shop-product-grid",
	labels: {
		singular: "Shop Product Grid",
		plural: "Shop Product Grids",
	},
	interfaceName: "ShopProductGridBlock",
	fields: [
		{
			name: "title",
			type: "text",
			label: "Title",
			admin: {
				description: "Optional title for the product grid section",
			},
		},
		{
			name: "description",
			type: "textarea",
			label: "Description",
			admin: {
				description: "Optional description for the product grid section",
			},
		},
		{
			name: "itemsPerPage",
			type: "number",
			label: "Items Per Page",
			defaultValue: 12,
			min: 1,
			max: 50,
			admin: {
				description: "Number of products to display per page",
			},
		},
		{
			name: "categoryFilter",
			type: "text",
			label: "Category Filter",
			admin: {
				description: "Filter products by specific category slug (optional)",
			},
		},
		{
			name: "brandFilter",
			type: "text",
			label: "Brand Filter",
			admin: {
				description: "Filter products by specific brand slug (optional)",
			},
		},
		{
			name: "tagFilter",
			type: "text",
			label: "Tag Filter",
			admin: {
				description: "Filter products by specific tag slug (optional)",
			},
		},
		{
			name: "showSearch",
			type: "checkbox",
			label: "Show Search",
			defaultValue: true,
			admin: {
				description: "Display search functionality",
			},
		},
		{
			name: "showSort",
			type: "checkbox",
			label: "Show Sort",
			defaultValue: true,
			admin: {
				description: "Display sorting options",
			},
		},
		{
			name: "showPagination",
			type: "checkbox",
			label: "Show Pagination",
			defaultValue: true,
			admin: {
				description: "Display pagination controls",
			},
		},
	],
};
