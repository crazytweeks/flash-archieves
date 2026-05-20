import { PayloadAiPluginLexicalEditorFeature } from "@ai-stack/payloadcms";
import {
	FixedToolbarFeature,
	HeadingFeature,
	InlineToolbarFeature,
	lexicalEditor,
} from "@payloadcms/richtext-lexical";
import type { CollectionConfig } from "payload";
import { anyone } from "@/access/anyone";
import { authenticated } from "@/access/authenticated";
import { TextColorFeature } from "@/components/RichText/features/textColor/feature.server";
import { TextFontFamilyFeature } from "@/components/RichText/features/textFontFamily/feature.server";
import { TextLetterSpacingFeature } from "@/components/RichText/features/textLetterSpacing/feature.server";
import { revalidateItem } from "@/hooks/revalidation";
import { skuFieldBeforeChange } from "./hooks/skuFieldBeforeChange";
import { updateAuthors } from "./hooks/updateAuthors";

export const Items: CollectionConfig = {
	slug: "items",
	dbName: "items",
	trash: true,
	timestamps: true,
	versions: {
		maxPerDoc: 20,
		drafts: true,
	},
	labels: {
		singular: "Item",
		plural: "Items",
	},
	access: {
		create: authenticated,
		delete: authenticated,
		read: anyone,
		update: authenticated,
	},
	admin: {
		useAsTitle: "name",
		group: "Shop",
		defaultColumns: ["name", "sku", "media", "brand", "category", "updatedAt"],
		groupBy: true,
	},
	fields: [
		{
			name: "name",
			type: "text",
			required: true,
			maxLength: 200,
			label: "Item Name",
		},
		{
			name: "sku",
			type: "text",
			required: true,
			unique: true,
			label: "SKU",
			admin: {
				description: "Stock Keeping Unit - unique identifier for this item",
			},
			hooks: {
				beforeChange: [skuFieldBeforeChange],
			},
		},
		{
			name: "description",
			type: "textarea",
			required: false,
			label: "Description",
			admin: {
				rows: 2,
				description: "Detailed description of this item",
			},
		},
		{
			name: "richDescription",
			type: "richText",
			required: false,
			label: "Rich Description",
			editor: lexicalEditor({
				features: () => {
					return [
						HeadingFeature({ enabledHeadingSizes: ["h1", "h2", "h3", "h4"] }),
						FixedToolbarFeature(),
						InlineToolbarFeature(),
						TextColorFeature(),
						TextFontFamilyFeature(),
						TextLetterSpacingFeature(),
						PayloadAiPluginLexicalEditorFeature(),
					];
				},
			}),
		},
		{
			type: "row",
			fields: [
				{
					name: "brand",
					type: "relationship",
					relationTo: "item-brands",
					required: false,
					label: "Brand",
					admin: {
						description: "Select the brand for this item",
						width: "33%",
					},
				},
				{
					name: "category",
					type: "relationship",
					relationTo: "item-categories",
					required: false,
					label: "Category",
					admin: {
						description: "Select the category for this item",
						width: "33%",
					},
				},
				{
					name: "uom",
					type: "relationship",
					relationTo: "units-of-measure",
					label: "Unit of Measure",
					required: false,
					admin: { description: "Default unit for this item", width: "33%" },
				},
			],
		},

		{
			name: "dimensions",
			type: "group",
			label: "Dimensions",
			fields: [
				{
					type: "row",
					fields: [
						{
							name: "length",
							type: "number",
							label: "Length",
							admin: { width: "33%" },
						},
						{
							name: "width",
							type: "number",
							label: "Width",
							admin: { width: "33%" },
						},
						{
							name: "height",
							type: "number",
							label: "Height",
							admin: { width: "33%" },
						},
					],
				},
				{
					type: "row",
					fields: [
						{
							name: "weight",
							type: "number",
							label: "Weight",
							admin: { width: "50%" },
						},
						{
							name: "unit",
							type: "select",
							defaultValue: "cm",
							options: [
								{ label: "Centimeters (cm)", value: "cm" },
								{ label: "Inches (in)", value: "in" },
								{ label: "Meters (m)", value: "m" },
							],
							admin: { width: "50%" },
						},
					],
				},
			],
		},
		{
			name: "specifications",
			type: "array",
			label: "Specifications",
			fields: [
				{
					name: "name",
					type: "text",
					required: true,
					label: "Specification Name",
				},
				{
					name: "value",
					type: "textarea",
					admin: { rows: 2 },
					required: true,
					label: "Value",
				},
			],
		},
		{
			name: "media",
			type: "upload",
			relationTo: "media",
			hasMany: true,
			label: "Media Files",
			maxRows: 20,
		},
		{
			type: "group",
			admin: {
				position: "sidebar",
				readOnly: true,
			},
			fields: [
				{
					name: "isActive",
					type: "checkbox",
					defaultValue: true,
					label: "Active",
					admin: {
						description: "Inactive items won't be available for products",
					},
				},
				{
					name: "notes",
					type: "textarea",
					required: false,
					label: "Internal Notes",
					admin: {
						description:
							"Internal notes for this item (not shown to customers)",
					},
				},
				{
					name: "tags",
					type: "relationship",
					relationTo: "tags",
					hasMany: true,
					maxRows: 10,
					label: "Tags",
					admin: {
						description: "Add tags to categorize this item",
					},
				},
				{
					name: "authors",
					type: "relationship",
					admin: {
						readOnly: true,
					},
					hasMany: true,
					relationTo: "users",
				},
			],
		},
		{
			type: "group",
			fields: [
				{
					name: "products",
					type: "join",
					collection: "products",
					on: "item",
				},
			],
		},
	],
	hooks: {
		// afterChange: [revalidateItem],
		beforeChange: [updateAuthors],
	},
};
