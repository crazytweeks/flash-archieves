import { revalidateTag } from "next/cache";
import type { CollectionConfig } from "payload";
import { authenticated } from "@/access/authenticated";
import { authenticatedOrPublished } from "@/access/authenticatedOrPublished";

export const RedirectRules: CollectionConfig = {
	slug: "redirect-rules",
	labels: { singular: "Redirect", plural: "Redirects" },
	admin: {
		useAsTitle: "from",
		group: "Site",
		description: "301/302 redirects",
	},
	access: {
		create: authenticated,
		delete: authenticated,
		read: authenticatedOrPublished,
		update: authenticated,
	},
	fields: [
		// tenant relationship injected automatically by multi-tenant plugin
		{
			name: "from",
			type: "text",
			required: true,
			admin: { description: "Path or glob (e.g. /old-path or /blog/* )" },
		},
		{
			name: "to",
			type: "text",
			required: true,
			admin: { description: "Destination absolute or relative URL" },
		},
		{
			name: "statusCode",
			type: "select",
			required: true,
			defaultValue: "301",
			options: [
				{ label: "301 Permanent", value: "301" },
				{ label: "302 Temporary", value: "302" },
			],
			admin: { description: "HTTP status code to use for redirect" },
		},
		{ name: "priority", type: "number", defaultValue: 0 },
		{ name: "active", type: "checkbox", defaultValue: true },
	],
	hooks: {
		afterChange: [
			async ({ req }) => {
				try {
					revalidateTag("redirects");
				} catch (e) {
					req.payload.logger.error("redirect revalidate error", e);
				}
			},
		],
		afterDelete: [
			async ({ req }) => {
				try {
					revalidateTag("redirects");
				} catch (e) {
					req.payload.logger.error("redirect delete revalidate error", e);
				}
			},
		],
		beforeChange: [
			async ({ data }) => {
				if (data && typeof data.statusCode === "string") {
					const num = parseInt(data.statusCode, 10);
					if (!Number.isNaN(num)) {
						(data as { statusCode?: number }).statusCode = num;
					}
				}
				return data;
			},
		],
	},
};
