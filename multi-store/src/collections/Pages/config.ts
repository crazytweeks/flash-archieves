import {
	MetaDescriptionField,
	MetaImageField,
	MetaTitleField,
	OverviewField,
	PreviewField,
} from "@payloadcms/plugin-seo/fields";
import {
	CookieOverlayBlock,
	OfferOverlayBlock,
} from "@repo/payload-blocks/blocks";
import type { CollectionConfig, TabsField } from "payload";
import { AIChatOverlayBlock } from "@/blocks/AIChatOverlay/config";
import { AIChatOverlayModernBlock } from "@/blocks/AIChatOverlayModern/config";
import { hero } from "@/blocks/heros/config";
import { OverlayBlock } from "@/blocks/OverlayBlock/config";
import { slugField } from "@/fields/slug";
import { getServerSideURL } from "@/utils/getURL";
import { enqueueSearchIndex } from "@/utils/searchIndexing";
import { authenticated } from "../../access/authenticated";
import { authenticatedOrPublished } from "../../access/authenticatedOrPublished";
import {
	populateCreatedAt,
	populateUpdatedAt,
} from "../../hooks/populateTimestamps";
import { generatePreviewPath } from "../../utils/generatePreviewPath";
import { contentTabField } from "../contentTabField";
import { revalidatePage, revalidatePageDelete } from "./hooks/revalidatePage";
import { updateAuthors } from "./hooks/updateAuthors";

const seo: TabsField["tabs"][number] = {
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
};

const overlays: TabsField["tabs"][number] = {
	name: "overlays",
	label: "Page Overlays",
	fields: [
		{
			name: "enabled",
			type: "checkbox",
			label: "Enable Page Overlays",
			defaultValue: false,
			admin: {
				description: "Enable overlay system for this specific page",
			},
		},
		{
			name: "overlayBlocks",
			type: "blocks",
			label: "Overlay Blocks",
			blocks: [
				OverlayBlock,
				CookieOverlayBlock,
				OfferOverlayBlock,
				AIChatOverlayBlock,
				AIChatOverlayModernBlock,
			],
			admin: {
				condition: (_, siblingData) => siblingData.enabled,
				description: "Configure overlays that will appear only on this page",
				initCollapsed: true,
			},
		},
	],
};

const PagesCollection: CollectionConfig<"pages"> = {
	slug: "pages",
	trash: true,
	access: {
		create: authenticated,
		delete: authenticated,
		read: authenticatedOrPublished,
		update: authenticated,
	},
	custom: {
		listOrder: 10,
	},
	defaultPopulate: {
		title: true,
		slug: true,
		_status: true,

		createdAt: true,
		updatedAt: true,
		authors: true,
		meta: {
			title: true,
		},
	},
	admin: {
		defaultColumns: [
			"title",
			"slug",
			"_status",
			"authors",
			"createdAt",
			"updatedAt",
		],
		livePreview: {
			url: ({ data, req }) => {
				const path = generatePreviewPath({
					collection: "pages",
					slug: typeof data?.slug === "string" ? data.slug : "",
					req: req,
					tenant:
						typeof data?.tenant === "string"
							? data.tenant
							: typeof data?.tenant === "object"
								? data.tenant?.id
								: undefined,
				});

				const url = `${getServerSideURL()}/${path}`;

				return url;
			},
		},
		preview: (data, { req }) => {
			const path = generatePreviewPath({
				collection: "pages",
				slug: typeof data?.slug === "string" ? data.slug : "",
				req: req,
			});

			return `${getServerSideURL()}/${path}`;
		},
		useAsTitle: "title",
		groupBy: true,
	},
	fields: [
		{
			name: "title",
			type: "text",
			required: true,
		},
		{
			type: "tabs",
			tabs: [hero, contentTabField, overlays, seo],
		},
		{
			name: "createdAt",
			type: "date",
			defaultValue: () => new Date(),
			admin: {
				position: "sidebar",
				date: {
					pickerAppearance: "dayAndTime",
					displayFormat: "d MMM yyy h:mm:ss a",
				},
				readOnly: true,
			},
		},
		{
			name: "updatedAt",
			type: "date",
			admin: {
				position: "sidebar",
				date: {
					pickerAppearance: "dayAndTime",
					displayFormat: "d MMM yyy h:mm:ss a",
				},
				readOnly: true,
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
		...slugField(),
	],
	hooks: {
		afterChange: [
			revalidatePage,
			async ({ doc }) => {
				try {
					await enqueueSearchIndex("page", doc);
				} catch {}
			},
		],
		beforeChange: [updateAuthors, populateCreatedAt, populateUpdatedAt],
		afterDelete: [
			revalidatePageDelete,
			async ({ doc }) => {
				try {
					await enqueueSearchIndex("page", doc, { remove: true });
				} catch {}
			},
		],
	},
	versions: {
		drafts: {
			autosave: {
				interval: 250, // We set this interval for optimal live preview
			},
		},
		maxPerDoc: 25,
	},
};

export { PagesCollection };
