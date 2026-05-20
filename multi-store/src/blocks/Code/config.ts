import type { Block } from "payload";

export const CodeBlock: Block = {
	slug: "code",
	interfaceName: "CodeBlockProps",
	imageURL: "/payload/blocks/code.png",
	labels: {
		plural: "Code Blocks",
		singular: "Code Block",
	},
	fields: [
		{ name: "title", type: "text" },
		{ name: "language", type: "text", defaultValue: "tsx" },
		{ name: "code", type: "textarea", required: true },
		{ name: "showCopy", type: "checkbox", defaultValue: true },
	],
};
