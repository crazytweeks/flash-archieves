import { lexicalEditor } from "@payloadcms/richtext-lexical";
import type { Block } from "payload";

export const BannerBlock: Block = {
	slug: "bannerBlock",
	dbName: "banner_block",
	interfaceName: "BannerBlockProps",
	labels: {
		singular: "Banner",
		plural: "Banners",
	},
	admin: {
		group: "Content",
	},
	fields: [
		{
			name: "style",
			type: "select",
			defaultValue: "info",
			options: [
				{ label: "Info", value: "info" },
				{ label: "Warning", value: "warning" },
				{ label: "Error", value: "error" },
				{ label: "Success", value: "success" },
			],
			required: true,
		},
		{
			name: "content",
			type: "richText",
			editor: lexicalEditor(),
			label: false,
			required: true,
		},
	],
};
