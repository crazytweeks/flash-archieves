import type { CollectionConfig } from "payload";
import { anyone } from "@/access/anyone";
import { authenticated } from "@/access/authenticated";

export const ItemType: CollectionConfig = {
	slug: "item-types",
	dbName: "item_types",
	trash: true,
	labels: {
		singular: "Item Type",
		plural: "Item Types",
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
			listOrder: 5,
		},
	},
	fields: [
		{
			name: "name",
			type: "text",
			required: true,
			maxLength: 100,
			label: "Type Name",
		},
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
			relationTo: "logo_icons",
			required: false,
			label: "Type Logo",
			admin: {
				description: "Type logo image",
			},
		},
	],
};
