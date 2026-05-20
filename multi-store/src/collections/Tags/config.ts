import type { CollectionConfig } from "payload";
import { anyone } from "@/access/anyone";
import { authenticated } from "@/access/authenticated";
import { slugField } from "@/fields/slug";

export const TagsCollection: CollectionConfig = {
	slug: "tags",
	labels: {
		singular: "Tag",
		plural: "Tags",
	},
	access: {
		create: authenticated,
		delete: authenticated,
		read: anyone,
		update: authenticated,
	},
	admin: {
		useAsTitle: "name",
		defaultColumns: ["name", "slug", "updatedAt"],
	},
	fields: [
		{
			name: "name",
			type: "text",
			required: true,
			unique: true,
			maxLength: 50,
			label: "Tag Name",
			hooks: {
				beforeChange: [
					({ value }) => {
						if (!value) return value;
						return value.toLowerCase().trim();
					},
				],
			},
		},

		...slugField("name"),
		{
			name: "description",
			type: "textarea",
			required: false,
			maxLength: 200,
			label: "Description",
			admin: {
				description: "Brief description of this tag",
			},
		},
		{
			name: "color",
			type: "select",
			required: false,
			defaultValue: "default",
			label: "Tag Color",
			options: [
				{ label: "Default", value: "default" },
				{ label: "Primary", value: "primary" },
				{ label: "Secondary", value: "secondary" },
				{ label: "Success", value: "success" },
				{ label: "Warning", value: "warning" },
				{ label: "Danger", value: "danger" },
			],
			admin: {
				description: "Color theme for this tag",
			},
		},
		{
			name: "isActive",
			type: "checkbox",
			defaultValue: true,
			label: "Active",
			admin: {
				description: "Inactive tags won't be shown on the frontend",
			},
		},
	],
};
