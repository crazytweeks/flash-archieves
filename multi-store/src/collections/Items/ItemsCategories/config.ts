import type { CollectionConfig } from "payload";
import { anyone } from "@/access/anyone";
import { authenticated } from "@/access/authenticated";
import { slugField } from "@/fields/slug";

export const ItemCategories: CollectionConfig = {
	slug: "item-categories",
	dbName: "item_categories",
	labels: {
		singular: "Item Category",
		plural: "Item Categories",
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
		defaultColumns: ["name", "slug", "updatedAt"],
	},
	fields: [
		{
			name: "name",
			type: "text",
			required: true,
			maxLength: 100,
			label: "Category Name",
		},

		...slugField("name"),
		{
			name: "description",
			type: "textarea",
			required: false,
			maxLength: 500,
			label: "Description",
			admin: {
				description: "Brief description of this category",
			},
		},
		{
			name: "image",
			type: "upload",
			relationTo: "media",
			required: false,
			label: "Category Image",
			admin: {
				description: "Featured image for this category",
			},
		},
		{
			name: "parent",
			type: "relationship",
			relationTo: "item-categories",
			required: false,
			label: "Parent Category",
			admin: {
				description: "Select a parent category to create a hierarchy",
			},
		},
		{
			name: "isActive",
			type: "checkbox",
			defaultValue: true,
			label: "Active",
			admin: {
				description: "Inactive categories won't be shown on the frontend",
			},
		},
	],
};
