import { PayloadAiPluginLexicalEditorFeature } from "@ai-stack/payloadcms";
import {
	BlocksFeature,
	BoldFeature,
	ItalicFeature,
	type LexicalEditorProps,
	LinkFeature,
	ParagraphFeature,
	UnderlineFeature,
} from "@payloadcms/richtext-lexical";
import { sharedBlocks } from "@repo/payload-blocks/blocks";
import { TextColorFeature } from "@/components/RichText/features/textColor/feature.server";
import { TextFontFamilyFeature } from "@/components/RichText/features/textFontFamily/feature.server";
import { TextLetterSpacingFeature } from "@/components/RichText/features/textLetterSpacing/feature.server";
import { lexicalBlocks } from "@/lib/lexical/lexicalBlocks";

type BlockSlug = (typeof lexicalBlocks)[number]["slug"];

export const defaultLexicalFeatures = (props?: {
	includeBlocksFeature?: boolean;
	skipBlockSlugs?: BlockSlug[];
}) => {
	const includeBlocksFeature =
		typeof props?.includeBlocksFeature === "boolean"
			? props.includeBlocksFeature
			: true;
	const skipBlockSlugs = Array.isArray(props?.skipBlockSlugs)
		? props.skipBlockSlugs
		: [];

	const blocks: LexicalEditorProps["features"] = [
		ParagraphFeature(),
		UnderlineFeature(),
		BoldFeature(),
		ItalicFeature(),
		TextColorFeature(),
		TextFontFamilyFeature(),
		TextLetterSpacingFeature(),
		LinkFeature({
			enabledCollections: ["pages", "posts"],
			fields: ({ defaultFields }) => {
				const defaultFieldsWithoutUrl = defaultFields.filter((field) => {
					if ("name" in field && field.name === "url") return false;
					return true;
				});
				return [
					...defaultFieldsWithoutUrl,
					{
						name: "url",
						type: "text",
						admin: {
							condition: ({ linkType }) => linkType !== "internal",
						},
						label: ({ t }) => t("fields:enterURL"),
						required: true,
					},
				];
			},
		}),
		PayloadAiPluginLexicalEditorFeature(),
	];

	if (includeBlocksFeature) {
		blocks.push(
			BlocksFeature({
				blocks: [
					...lexicalBlocks.filter((b) => !skipBlockSlugs.includes(b.slug)),
					...sharedBlocks({
						marquee: {
							logoCollectionSlug: "logo_icons",
						},
						testimonial: {
							avatarCollectionSlug: "logo_icons",
						},
					}).filter((b) => !skipBlockSlugs.includes(b.slug)),
				],
			}),
		);
	}

	return blocks;
};
