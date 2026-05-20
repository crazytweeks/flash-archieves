import { PayloadAiPluginLexicalEditorFeature } from "@ai-stack/payloadcms";
import {
	FixedToolbarFeature,
	HeadingFeature,
	InlineToolbarFeature,
	lexicalEditor,
} from "@payloadcms/richtext-lexical";
import type { Block } from "payload";
import { TextColorFeature } from "@/components/RichText/features/textColor/feature.server";
import { TextFontFamilyFeature } from "@/components/RichText/features/textFontFamily/feature.server";
import { TextLetterSpacingFeature } from "@/components/RichText/features/textLetterSpacing/feature.server";
import { linkGroup } from "../../fields/linkGroup";

export const CallToActionBlock: Block = {
	slug: "cta",
	dbName: "callToAction",
	interfaceName: "CTAProps",
	fields: [
		{
			name: "richText",
			type: "richText",
			editor: lexicalEditor({
				features({ defaultFeatures }) {
					return [
						...defaultFeatures,
						HeadingFeature({ enabledHeadingSizes: ["h1", "h2", "h3", "h4"] }),
						FixedToolbarFeature(),
						InlineToolbarFeature(),
						TextColorFeature(),
						TextFontFamilyFeature(),
						TextLetterSpacingFeature(),
						PayloadAiPluginLexicalEditorFeature(),
						// BlocksFeature({
						// 	blocks: [...sharedBlocks],
						// }),
						// Add any additional features here
					];
				},
			}),
			label: false,
		},
		linkGroup({
			appearances: ["bordered", "solid", "shadow", "faded"],
			overrides: {
				maxRows: 2,
			},
		}),
	],
	labels: {
		plural: "Calls to Action",
		singular: "Call to Action",
	},
};
