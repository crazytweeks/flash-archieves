import type { Block } from "payload";

export const QuoteBlock: Block = {
	slug: "quote-block",
	interfaceName: "QuoteBlock",
	fields: [
		{ name: "title", type: "text" },
		{
			name: "items",
			type: "array",
			fields: [
				{ name: "quote", type: "textarea", required: true },
				{ name: "author", type: "text" },
				{ name: "role", type: "text" },
				{ name: "avatar", type: "upload", relationTo: "media" },
			],
		},
	],
};
