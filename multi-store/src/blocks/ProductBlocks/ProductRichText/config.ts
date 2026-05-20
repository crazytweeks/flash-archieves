import { PayloadAiPluginLexicalEditorFeature } from "@ai-stack/payloadcms";
import {
	BlocksFeature,
	FixedToolbarFeature,
	HeadingFeature,
	InlineToolbarFeature,
	lexicalEditor,
} from "@payloadcms/richtext-lexical";
import type { Block } from "payload";
import { TextColorFeature } from "@/components/RichText/features/textColor/feature.server";
import { TextFontFamilyFeature } from "@/components/RichText/features/textFontFamily/feature.server";
import { TextLetterSpacingFeature } from "@/components/RichText/features/textLetterSpacing/feature.server";
import { lexicalSharedBlocks } from "@/lib/lexical/lexicalSharedBlocks";

export const ProductRichText: Block = {
	slug: "product-rich-text",
	labels: {
		singular: "Product Rich Text",
		plural: "Product Rich Text",
	},
	fields: [
		{
			name: "content",
			type: "richText",
			label: "Content",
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
						BlocksFeature({
							blocks: lexicalSharedBlocks(),
						}),
						// Add any additional features here
					];
				},
			}),
		},
	],
};

export default ProductRichText;
