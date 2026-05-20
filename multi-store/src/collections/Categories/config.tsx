import {
	MetaDescriptionField,
	MetaImageField,
	MetaTitleField,
	OverviewField,
	PreviewField,
} from "@payloadcms/plugin-seo/fields";
import type { CollectionConfig } from "payload";

import { anyone } from "@/access/anyone";
import { authenticated } from "@/access/authenticated";
import { slugField } from "@/fields/slug";

export const PostsCategoriesCollection: CollectionConfig<"posts-categories"> = {
	slug: "posts-categories",
	dbName: "posts_categories",
	custom: {
		listOrder: 30,
	},
	access: {
		create: authenticated,
		delete: authenticated,
		read: anyone,
		update: authenticated,
	},
	admin: {
		group: "Social",
		useAsTitle: "title",
		defaultColumns: ["title", "slug", "updatedAt"],
	},
	defaultPopulate: {
		title: true,
		slug: true,
		meta: {
			image: true,
			description: true,
		},
	},

	fields: [
		{
			name: "title",
			type: "text",
			required: true,
		},
		{
			name: "type",
			type: "select",
			required: true,
			options: [
				{ value: "product", label: "Product" },
				{ value: "service", label: "Service" },
				{ value: "blog", label: "Blog" },
				{ value: "other", label: "Other" },
			],
			defaultValue: "other",
			admin: {
				position: "sidebar",
			},
		},
		{
			label: "SEO",
			type: "tabs",
			tabs: [
				{
					name: "meta",
					label: "SEO",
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
						}),

						MetaDescriptionField({}),
						PreviewField({
							// if the `generateUrl` function is configured
							hasGenerateFn: true,

							// field paths to match the target field for data
							titlePath: "meta.title",
							descriptionPath: "meta.description",
						}),
					],
				},
			],
		},

		...slugField(),
	],
};
