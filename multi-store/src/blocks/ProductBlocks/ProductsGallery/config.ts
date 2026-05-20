import type { Block } from "payload";

const paddingMarginOptions = [
	{ label: "None", value: "none" },
	{ label: "Small", value: "small" },
	{ label: "Medium", value: "medium" },
	{ label: "Large", value: "large" },
	{ label: "Extra Large", value: "xlarge" },
];

export const ProductsGalleryBlock: Block = {
	slug: "products-gallery",
	interfaceName: "ProductsGalleryBlockProps",
	fields: [
		{
			name: "title",
			type: "text",
			admin: { placeholder: "Featured products" },
		},
		{
			name: "subtitle",
			type: "textarea",
		},
		{
			type: "row",
			fields: [
				{
					name: "showCategory",
					type: "checkbox",
					defaultValue: true,
					admin: {
						width: "50%",
					},
				},
				{
					name: "showRating",
					type: "checkbox",
					defaultValue: true,
					admin: {
						width: "50%",
					},
				},
				{
					name: "showAddToCartButton",
					type: "checkbox",
					defaultValue: true,
					admin: {
						width: "50%",
					},
				},
				{
					name: "showViewDetailsButton",
					type: "checkbox",
					defaultValue: true,
					admin: {
						width: "50%",
					},
				},
			],
		},
		{
			name: "filter",
			type: "group",
			label: "Product Filter",
			fields: [
				{
					name: "categories",
					type: "relationship",
					relationTo: "item-categories",
					label: "Categories",
					hasMany: true,
				},
				{
					name: "tags",
					type: "relationship",
					relationTo: "tags",
					label: "Tags",
					hasMany: true,
				},
				{
					name: "featured",
					type: "checkbox",
					label: "Featured Only",
					defaultValue: false,
				},
				{
					name: "minPrice",
					type: "number",
					label: "Min Price",
				},
				{
					name: "maxPrice",
					type: "number",
					label: "Max Price",
				},
				{
					name: "sort",
					type: "select",
					options: [
						{ label: "Newest", value: "newest" },
						{ label: "Price: Low to High", value: "price-asc" },
						{ label: "Price: High to Low", value: "price-desc" },
						{ label: "Name: A-Z", value: "name-asc" },
						{ label: "Name: Z-A", value: "name-desc" },
					],
					defaultValue: "newest",
				},
				{
					name: "limit",
					type: "number",
					label: "Max Products",
					min: 1,
					max: 24,
					defaultValue: 8,
				},
			],
		},

		{
			type: "group",
			fields: [
				{
					type: "checkbox",
					name: "disableInnerContainer",
					label: "Disable Inner Container",
					defaultValue: false,
					admin: {
						description:
							"Disables the inner container wrapper, allowing full-width content.",
					},
				},
				{
					name: "align",
					type: "select",
					options: [
						{ label: "Left", value: "left" },
						{ label: "Center", value: "center" },
						{ label: "Right", value: "right" },
					],
					defaultValue: "left",
					admin: { width: "50%" },
				},
				{
					name: "padding",
					type: "group",
					label: "Padding",
					fields: [
						{
							name: "top",
							type: "select",
							label: "Top",
							options: paddingMarginOptions,
							defaultValue: "medium",
							admin: {
								width: "50%",
							},
						},
						{
							name: "bottom",
							type: "select",
							label: "Bottom",
							options: paddingMarginOptions,
							defaultValue: "medium",
							admin: {
								width: "50%",
							},
						},
					],
					admin: {
						width: "50%",
						condition: (_, siblingData) => !siblingData.disableInnerContainer,
					},
				},
				{
					name: "margin",
					type: "group",
					label: "Margin",
					fields: [
						{
							name: "top",
							type: "select",
							label: "Top",
							options: paddingMarginOptions,
							defaultValue: "none",
							admin: {
								width: "50%",
							},
						},
						{
							name: "bottom",
							type: "select",
							label: "Bottom",
							options: paddingMarginOptions,
							defaultValue: "medium",
							admin: {
								width: "50%",
							},
						},
					],
					admin: {
						width: "50%",
						condition: (_, siblingData) => !siblingData.disableInnerContainer,
					},
				},
				{
					name: "variant",
					type: "select",
					label: "Gallery Variant",
					options: [
						{ label: "Grid", value: "grid" },
						{ label: "Carousel", value: "carousel" },
						{ label: "Masonry", value: "masonry" },
						{ label: "List", value: "list" },
						{ label: "Slider", value: "slider" },
						{ label: "Compact", value: "compact" },
						{ label: "Showcase", value: "showcase" },
					],
					defaultValue: "grid",
				},
				{
					name: "productCardDesign",
					type: "select",
					label: "Product Card Design",
					options: [
						{ label: "Default", value: "default" },
						{ label: "Minimal", value: "minimal" },
						{ label: "Detailed", value: "detailed" },
						{ label: "Compact", value: "compact" },
						{ label: "Featured", value: "featured" },
					],
					defaultValue: "default",
					admin: {
						description: "Choose the visual style for product cards",
					},
				},
				{
					name: "columns",
					type: "number",
					min: 2,
					max: 4,
					defaultValue: 3,
					admin: {
						description: "Number of columns on desktop (2-4)",
						step: 1,
						condition: (data) => data.variant === "grid",
					},
				},
			],
		},
	],
};
