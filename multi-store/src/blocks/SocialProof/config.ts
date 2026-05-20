import type { Block } from "payload";

export const SocialProofBlock: Block = {
	slug: "social-proof",
	interfaceName: "SocialProofBlock",
	fields: [
		{ name: "title", type: "text", defaultValue: "Trusted by teams" },
		{
			name: "logos",
			type: "array",
			labels: { singular: "Logo", plural: "Logos" },
			fields: [
				{ name: "alt", type: "text" },
				{ name: "src", type: "text", label: "Image URL" },
				{ name: "url", type: "text", label: "Link URL" },
			],
		},
	],
};
