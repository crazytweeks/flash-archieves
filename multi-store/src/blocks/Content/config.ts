import { BlocksFeature, lexicalEditor } from "@payloadcms/richtext-lexical";
import type { Block, Field } from "payload";
import { AlignmentField } from "@/fields/alignmentField";
import { colorPickerField } from "@/fields/color/colorPickerField";
import { link } from "@/fields/link";
import { radiusFields } from "@/fields/radiusFields";
import { marginFields, paddingFields } from "@/fields/spacingFields";
import { lexicalFeatures } from "@/lib/lexical/lexicalFeatures";
import { lexicalSharedBlocks } from "@/lib/lexical/lexicalSharedBlocks";
import { AlertBlock } from "../AlertBlock/config";
import { ArchiveBlock } from "../ArchiveBlock/config";
import { BannerBlock } from "../Banner/config";
import { CallToActionBlock } from "../CallToAction/config";
import { CustomHeroBlock } from "../CustomHero/config";
import { FormBlock } from "../Form/config";

const columnFields: Field[] = [
	{
		name: "size",
		type: "select",
		defaultValue: "oneThird",
		options: [
			{
				label: "One Sixth",
				value: "oneSixth",
			},
			{
				label: "One Third",
				value: "oneThird",
			},
			{
				label: "Half",
				value: "half",
			},
			{
				label: "Two Thirds",
				value: "twoThirds",
			},
			{
				label: "Five Sixth",
				value: "fiveSixth",
			},
			{
				label: "Full",
				value: "full",
			},
		],
	},
	{
		name: "richText",
		type: "richText",
		editor: lexicalEditor({
			features({ defaultFeatures, rootFeatures }) {
				return [
					...defaultFeatures,
					// ...rootFeatures,
					...lexicalFeatures,
					BlocksFeature({
						blocks: [
							...lexicalSharedBlocks(),
							FormBlock,
							CallToActionBlock,
							BannerBlock,
							AlertBlock,
							ArchiveBlock,
							CustomHeroBlock,
						],
					}),
					// Add any additional features here
				];
			},
		}),
		localized: true,
		label: false,
	},
	{
		name: "enableLink",
		type: "checkbox",
	},
	{
		name: "enableProse",
		type: "checkbox",
		defaultValue: true,
	},
	paddingFields,
	link({
		overrides: {
			admin: {
				condition: (_, { enableLink }) => Boolean(enableLink),
			},
		},
	}),
	colorPickerField({
		name: "background",
		label: "Background Color",
	}),
];

export const Content: Block = {
	slug: "content",
	interfaceName: "ContentBlock",
	fields: [
		{
			name: "columns",
			type: "array",
			admin: {
				initCollapsed: true,
			},
			fields: columnFields,
		},
		{
			label: "Styling Options",
			type: "collapsible",
			fields: [
				AlignmentField,
				marginFields,
				paddingFields,
				...radiusFields,
				colorPickerField({
					name: "background",
					label: "Background Color",
				}),
			],
		},
	],
};
