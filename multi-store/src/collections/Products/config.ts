import {
	MetaDescriptionField,
	MetaImageField,
	MetaTitleField,
	OverviewField,
	PreviewField,
} from "@payloadcms/plugin-seo/fields";
import {
	FixedToolbarFeature,
	HeadingFeature,
	InlineToolbarFeature,
	lexicalEditor,
} from "@payloadcms/richtext-lexical";
import { sharedBlocks } from "@repo/payload-blocks/blocks";
import type { CollectionConfig, GroupField } from "payload";
import { authenticated } from "@/access/authenticated";
import { authenticatedOrPublished } from "@/access/authenticatedOrPublished";
// import {
// 	revalidateProduct,
// 	revalidateProductDelete,
// } from "@/hooks/revalidation";
import { Content } from "@/blocks/Content/config";
import { TextColorFeature } from "@/components/RichText/features/textColor/feature.server";
import { TextFontFamilyFeature } from "@/components/RichText/features/textFontFamily/feature.server";
import { TextLetterSpacingFeature } from "@/components/RichText/features/textLetterSpacing/feature.server";
import { slugField } from "@/fields/slug";
import { enqueueSearchIndex } from "@/utils/searchIndexing";
import { LogoIconsCollection } from "../LogoIcons/config";
import { MediaCollection } from "../Media/config";
import { handleProductBeforeChange } from "./hooks/beforeChange";
// import {
// 	revalidateProduct,
// 	revalidateProductDelete,
// } from "./hooks/handleRevalidate";
import { updateAuthors } from "./hooks/updateAuthors";

const seo: GroupField = {
	name: "meta",
	label: "SEO",
	type: "group",
	fields: [
		OverviewField({
			titlePath: "meta.title",
			descriptionPath: "meta.description",
			imagePath: "meta.image",
		}),
		MetaTitleField({
			hasGenerateFn: true,
		}),
		MetaImageField({
			relationTo: "media",
			hasGenerateFn: true,
		}),

		MetaDescriptionField({
			hasGenerateFn: true,
		}),
		PreviewField({
			// if the `generateUrl` function is configured
			hasGenerateFn: true,
			// field paths to match the target field for data
			titlePath: "meta.title",
			descriptionPath: "meta.description",
		}),
	],
};

export const Products: CollectionConfig = {
	slug: "products",
	trash: true,
	dbName: "products",
	timestamps: true,
	labels: {
		singular: "Product",
		plural: "Products",
	},
	access: {
		create: authenticated,
		delete: authenticated,
		read: authenticatedOrPublished,
		update: authenticated,
	},
	admin: {
		useAsTitle: "name",
		group: "Shop",
		groupBy: true,
		defaultColumns: [
			"name",
			"item",
			"slug",
			"price",
			"_status",
			"isFeatured",
			"updatedAt",
		],
	},
	versions: {
		drafts: {
			autosave: {
				interval: 250, // We set this interval for optimal live preview
			},
		},
		maxPerDoc: 5,
	},
	fields: [
		{
			name: "useItemFields",
			type: "checkbox",
			label: "Use Item Fields",
			defaultValue: true,
			admin: {
				description: "Use fields from the selected item",
				position: "sidebar",
			},
		},
		{
			name: "useItemMedia",
			type: "checkbox",
			label: "Use Item Media",
			defaultValue: true,
			admin: {
				description: "Use media from the selected item",
				position: "sidebar",
			},
		},
		...slugField("name", {
			slugOverrides: {
				admin: {
					position: "sidebar",
				},
			},
		}),
		{
			name: "type",
			type: "radio",
			label: "Product Type",
			defaultValue: "internal",
			options: [
				{ label: "External", value: "external" },
				{ label: "Internal", value: "internal" },
			],
			admin: {
				position: "sidebar",
			},
		},
		{
			name: "authors",
			type: "relationship",
			admin: {
				position: "sidebar",
				readOnly: true,
			},
			hasMany: true,
			relationTo: "users",
		},
		{
			name: "item",
			type: "relationship",
			relationTo: "items",
			required: true,
			label: "Base Item",
			admin: {
				description: "Select the master item this product is based on",
				width: "50%",
				allowCreate: false,
				condition: (_, { type } = {}) => type === "internal",
				// allowCreate: false,
			},
		},
		{
			name: "externalURL",
			type: "text",
			label: "External Product URL",
			required: true,
			admin: {
				description: "URL for the external product page",
				width: "50%",
				condition: (_, { type } = {}) => type === "external",
			},
		},
		{
			name: "name",
			type: "text",
			required: false,
			maxLength: 200,
			admin: {
				condition: (_, siblingData) => !siblingData?.useItemFields,
			},
			label: "Product Name",
		},
		{
			name: "description",
			type: "textarea",
			required: false,
			label: "Short Description",
			admin: {
				description: "Brief description for product listings",
				condition: (_, siblingData) => !siblingData?.useItemFields,
			},
		},
		{
			name: "longDescription",
			type: "richText",
			required: false,
			label: "Detailed Description",
			admin: {
				description: "Detailed product description with rich formatting",
			},

			editor: lexicalEditor({
				features: ({ defaultFeatures }) => {
					return [
						...defaultFeatures,
						HeadingFeature({
							enabledHeadingSizes: ["h1", "h2", "h3", "h4"],
						}),
						FixedToolbarFeature(),
						InlineToolbarFeature(),

						TextColorFeature(),
						TextFontFamilyFeature(),
						TextLetterSpacingFeature(),
					];
				},
			}),
		},
		{
			name: "content",
			type: "blocks",
			blocks: [
				...sharedBlocks({
					marquee: {
						logoCollectionSlug: LogoIconsCollection.slug,
					},
					faq: {
						imageCollectionSlug: LogoIconsCollection.slug,
					},
					media: {
						mediaCollectionSlug: MediaCollection.slug,
					},
					testimonial: {
						avatarCollectionSlug: LogoIconsCollection.slug,
					},
				}),
				Content,
			],
		},
		{
			name: "pricing",
			type: "group",
			label: "Pricing",
			fields: [
				{
					type: "row",
					fields: [
						{
							name: "price",
							type: "number",
							required: true,
							min: 0,
							label: "Regular Price",
							admin: { width: "50%" },
						},
						{
							name: "currency",
							type: "select",
							defaultValue: "INR",
							options: [
								{ label: "Indian Rupee (₹)", value: "INR" },
								{ label: "US Dollar ($)", value: "USD" },
								{ label: "Euro (€)", value: "EUR" },
							],
							admin: { width: "50%" },
						},
					],
				},
				{
					type: "row",
					fields: [
						{
							name: "salePrice",
							type: "number",
							min: 0,
							label: "Sale Price",
							admin: { width: "50%" },
						},
						{
							name: "costPrice",
							type: "number",
							min: 0,
							label: "Cost Price",
							admin: {
								width: "50%",
								description: "Internal cost (not shown to customers)",
							},
						},
					],
				},
			],
		},
		{
			name: "inventory",
			type: "group",
			label: "Inventory",
			fields: [
				{
					name: "manageStock",
					type: "checkbox",
					defaultValue: true,
					label: "Manage Stock",
					admin: {
						description: "Enable stock management for this product",
					},
				},
				{
					type: "row",
					fields: [
						{
							name: "stockQuantity",
							type: "number",
							defaultValue: 0,
							min: 0,
							label: "Stock Quantity",
							admin: {
								width: "33%",
								condition: (_, siblingsData) => siblingsData.manageStock,
							},
						},
						{
							name: "lowStockThreshold",
							type: "number",
							defaultValue: 5,
							min: 0,
							label: "Low Stock Alert",
							admin: {
								width: "33%",
								condition: (_, siblingsData) => siblingsData.manageStock,
							},
						},
						{
							name: "stockStatus",
							type: "select",
							defaultValue: "in-stock",
							options: [
								{ label: "In Stock", value: "in-stock" },
								{ label: "Out of Stock", value: "out-of-stock" },
								{ label: "On Backorder", value: "backorder" },
							],
							admin: { width: "33%" },
						},
					],
				},
			],
		},
		{
			name: "media",
			type: "upload",
			relationTo: "media",
			label: "Media files",
			hasMany: true,
			maxRows: 10,
			admin: {
				condition: (_, siblingData) => !siblingData?.useItemMedia,
			},
		},

		{
			name: "tags",
			type: "relationship",
			relationTo: "tags",
			hasMany: true,
			required: false,
			label: "Tags",
			admin: {
				position: "sidebar",
			},
		},
		{
			name: "isFeatured",
			type: "checkbox",
			defaultValue: false,
			label: "Featured Product",
			admin: {
				position: "sidebar",
				description: "Show this product in featured sections",
			},
		},
		{
			name: "isDigital",
			type: "checkbox",
			defaultValue: false,
			label: "Digital Product",
			admin: {
				position: "sidebar",
				description: "This is a digital/downloadable product",
			},
		},
		{
			name: "relatedProducts",
			type: "relationship",
			relationTo: "products",
			hasMany: true,
			required: false,
			label: "Related Products",
			admin: {
				position: "sidebar",
			},
			filterOptions({ id }) {
				return {
					id: { not_equals: id },
				};
			},
		},
		seo,
	],
	hooks: {
		beforeChange: [updateAuthors, handleProductBeforeChange],
		afterChange: [
			// revalidateProduct,
			async ({ doc }) => {
				try {
					await enqueueSearchIndex("product", doc);
				} catch {}
			},
		],
		afterDelete: [
			// revalidateProductDelete,
			async ({ doc }) => {
				try {
					await enqueueSearchIndex("product", doc, { remove: true });
				} catch {}
			},
		],
	},
};
