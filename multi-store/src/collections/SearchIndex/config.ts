import type { CollectionConfig } from "payload";
import { authenticated } from "@/access/authenticated";

// Internal denormalized search documents (supports incremental indexing / future external search service)
export const SearchIndex: CollectionConfig = {
	slug: "search-index",
	labels: { singular: "Search Doc", plural: "Search Index" },
	admin: {
		group: "Internal",
		description: "System-maintained search documents",
		hidden: true,
	},
	access: {
		create: authenticated,
		delete: authenticated,
		read: authenticated, // restrict; not public
		update: authenticated,
	},
	fields: [
		// tenant relationship injected automatically by multi-tenant plugin
		{
			name: "docType",
			type: "text",
			required: true,
			admin: { description: "e.g. page, product, category" },
		},
		{ name: "refId", type: "text", required: true },
		{ name: "title", type: "text" },
		{ name: "slug", type: "text" },
		{ name: "locale", type: "text" },
		{ name: "body", type: "textarea" },
		{
			name: "facets",
			type: "json",
			admin: { description: "status, categories, tags, other facet values" },
		},
		{ name: "published", type: "checkbox", defaultValue: true },
		{ name: "publishedAt", type: "date" },
		{
			name: "updatedAtSource",
			type: "date",
			admin: { description: "Source doc updatedAt (copied)" },
		},
		{ name: "syncedAt", type: "date" },
		{ name: "version", type: "number", defaultValue: 1 },
	],
	hooks: {
		beforeChange: [
			async ({ data }) => {
				data.syncedAt = new Date().toISOString();
				return data;
			},
		],
	},
	indexes: [
		{ fields: ["tenant", "docType"] },
		{ fields: ["tenant", "docType", "refId"], unique: true },
		{ fields: ["tenant", "docType", "published"] },
	],
};
