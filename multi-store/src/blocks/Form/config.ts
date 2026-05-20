import { lexicalEditor } from "@payloadcms/richtext-lexical";
import type { Block } from "payload";

export const FormBlock: Block = {
	slug: "formBlock",
	interfaceName: "FormBlockProps",
	imageURL: "/payload/blocks/form.png",
	fields: [
		{
			name: "form",
			type: "relationship",
			relationTo: "forms",
			required: true,
		},
		{
			name: "enableIntro",
			type: "checkbox",
			label: "Enable Intro Content",
		},
		{
			name: "introContent",
			type: "richText",
			admin: {
				condition: (_, { enableIntro }) => Boolean(enableIntro),
			},
			editor: lexicalEditor(),
			label: "Intro Content",
		},
	],
	graphQL: {
		singularName: "FormBlock",
	},
	labels: {
		plural: "Form Blocks",
		singular: "Form Block",
	},
};
