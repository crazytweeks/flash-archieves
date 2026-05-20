import type { Block } from "payload";

export const ShopSearch: Block = {
	slug: "shop-search",
	labels: {
		singular: "Shop Search",
		plural: "Shop Searches",
	},
	interfaceName: "ShopSearchBlock",
	fields: [
		{
			name: "title",
			type: "text",
			label: "Title",
			defaultValue: "Search Products",
			admin: {
				description: "Section title (shown when showTitle is enabled)",
			},
		},
		{
			name: "placeholder",
			type: "text",
			label: "Placeholder",
			defaultValue: "Search products...",
			admin: {
				description: "Search input placeholder text",
			},
		},
		{
			name: "buttonText",
			type: "text",
			label: "Button Text",
			defaultValue: "Search",
			admin: {
				description: "Search button text",
			},
		},
		{
			name: "showTitle",
			type: "checkbox",
			label: "Show Title",
			defaultValue: true,
			admin: {
				description: "Display the section title",
			},
		},
		{
			name: "variant",
			type: "select",
			label: "Variant",
			defaultValue: "default",
			options: [
				{ label: "Default", value: "default" },
				{ label: "Compact", value: "compact" },
				{ label: "Full Width", value: "fullwidth" },
			],
			admin: {
				description: "Search component display variant",
			},
		},
	],
};
