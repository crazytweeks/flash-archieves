import type { CollectionConfig } from "payload";
import { anyone } from "@/access/anyone";
import { authenticated } from "@/access/authenticated";
import { slugField } from "@/fields/slug";

export const ItemBrands: CollectionConfig = {
	slug: "item-brands",
	dbName: "item_brands",
	trash: true,
	labels: {
		singular: "Item Brand",
		plural: "Item Brands",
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
		defaultColumns: [
			"name",
			"slug",
			"description",
			"logo",
			"isActive",
			"updatedAt",
		],
		custom: {
			listOrder: 3,
		},
		description: "Manage item brands",
	},
	fields: [
		{
			name: "name",
			type: "text",
			required: true,
			maxLength: 100,
			label: "Brand Name",
		},
		...slugField("name"),
		{
			name: "description",
			type: "textarea",
			required: false,
			maxLength: 500,
			label: "Description",
			admin: {
				description: "Brief description of this brand",
			},
		},
		{
			name: "logo",
			type: "upload",
			relationTo: "media",
			required: false,
			label: "Brand Logo",
			admin: {
				description: "Brand logo image",
			},
		},
		{
			name: "website",
			type: "text",
			required: false,
			label: "Website URL",
			admin: {
				description: "Official brand website",
			},
		},
		{
			name: "isActive",
			type: "checkbox",
			defaultValue: true,
			label: "Active",
			admin: {
				description: "Inactive brands won't be shown on the frontend",
			},
		},
		{
			name: "sortOrder",
			type: "number",
			defaultValue: 0,
			label: "Sort Order",
			admin: {
				description: "Lower numbers appear first",
			},
		},
	],
};
