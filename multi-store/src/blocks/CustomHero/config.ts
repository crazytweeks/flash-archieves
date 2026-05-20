import { PayloadAiPluginLexicalEditorFeature } from "@ai-stack/payloadcms";
import {
	BlockquoteFeature,
	BoldFeature,
	FixedToolbarFeature,
	HeadingFeature,
	InlineToolbarFeature,
	ItalicFeature,
	lexicalEditor,
	ParagraphFeature,
	UnderlineFeature,
} from "@payloadcms/richtext-lexical";
import type { Block } from "payload";
import { TextColorFeature } from "@/components/RichText/features/textColor/feature.server";
import { TextFontFamilyFeature } from "@/components/RichText/features/textFontFamily/feature.server";
import { TextLetterSpacingFeature } from "@/components/RichText/features/textLetterSpacing/feature.server";
import { linkGroup } from "@/fields/linkGroup";

const CustomHeroBlock: Block = {
	slug: "customHero",
	admin: {
		group: "Hero",
	},
	interfaceName: "CustomHeroBlockProps",
	imageURL: "/payload/blocks/Hero1.png",
	labels: {
		singular: "Custom Hero",
		plural: "Custom Heroes",
	},
	fields: [
		{
			name: "variant",
			type: "select",
			defaultValue: "split",
			label: "Hero Variant",
			options: [
				{
					label: "Split Layout - Content beside image",
					value: "split",
				},
				{
					label: "Full Screen - Large background image with overlay",
					value: "fullscreen",
				},
				{
					label: "Gradient - Gradient background with content",
					value: "gradient",
				},
				{
					label: "Cards - Content in cards layout",
					value: "cards",
				},
				{
					label: "Minimal - Clean and simple design",
					value: "minimal",
				},
			],
			required: true,
		},
		{
			name: "eyebrow",
			type: "text",
			label: "Eyebrow Text (Small text above title)",
		},
		{
			name: "title",
			type: "richText",
			label: "Title",
			editor: lexicalEditor({
				features: ({ defaultFeatures, rootFeatures }) => {
					return [
						...defaultFeatures,
						// ...rootFeatures,
						ParagraphFeature(),
						UnderlineFeature(),
						BoldFeature(),
						ItalicFeature(),
						BlockquoteFeature(),
						HeadingFeature({ enabledHeadingSizes: ["h1", "h2", "h3", "h4"] }),
						FixedToolbarFeature(),
						InlineToolbarFeature(),
						TextColorFeature(),
						TextFontFamilyFeature(),
						TextLetterSpacingFeature(),
					];
				},
			}),
			required: true,
		},
		{
			name: "description",
			type: "richText",
			label: "Description",
			editor: lexicalEditor({
				features: () => {
					return [
						HeadingFeature({ enabledHeadingSizes: ["h1", "h2", "h3", "h4"] }),
						FixedToolbarFeature(),
						InlineToolbarFeature(),
						TextColorFeature(),
						TextFontFamilyFeature(),
						TextLetterSpacingFeature(),
						PayloadAiPluginLexicalEditorFeature(),
					];
				},
			}),
		},
		{
			name: "imageBadge",
			type: "group",
			admin: {
				condition: (_, { variant } = {}) =>
					["split", "fullscreen", "cards"].includes(variant),
			},
			fields: [
				{
					name: "image",
					type: "upload",
					relationTo: "media",
					label: "Hero Image",
				},
				{
					name: "imageRoundness",
					label: "Image Roundness",
					type: "select",
					options: [
						{ label: "None", value: "none" },
						{ label: "Small", value: "sm" },
						{ label: "Medium", value: "md" },
						{ label: "Large", value: "lg" },
					],
				},
				{
					name: "badgeText",
					type: "text",
					label: "Badge Text",
					required: false,
				},
				{
					name: "badgePosition",
					type: "select",
					label: "Badge Position",
					admin: {
						condition: (_, { badgeText } = {}) =>
							Boolean(badgeText) && badgeText.trim().length > 0,
					},
					options: [
						{ label: "Top Left", value: "top-left" },
						{ label: "Top Right", value: "top-right" },
						{ label: "Bottom Left", value: "bottom-left" },
						{ label: "Bottom Right", value: "bottom-right" },
					],
				},
			],
		},
		{
			name: "features",
			type: "array",
			label: "Feature List",
			maxRows: 6,
			fields: [
				{
					name: "feature",
					type: "text",
					required: true,
				},
			],
		},
		linkGroup({
			overrides: {
				maxRows: 3,
			},
		}),
		{
			name: "settings",
			type: "group",
			label: "Design Settings",
			fields: [
				{
					name: "contentAlignment",
					type: "select",
					defaultValue: "left",
					label: "Content Alignment",
					options: [
						{ label: "Left", value: "left" },
						{ label: "Center", value: "center" },
						{ label: "Right", value: "right" },
					],
				},
				{
					name: "colorScheme",
					type: "select",
					defaultValue: "primary",
					label: "Color Scheme",
					options: [
						{ label: "Primary (Blue)", value: "primary" },
						{ label: "Secondary (Purple)", value: "secondary" },
						{ label: "Success (Green)", value: "success" },
						{ label: "Warning (Orange)", value: "warning" },
						{ label: "Danger (Red)", value: "danger" },
					],
				},
				{
					name: "imagePosition",
					type: "select",
					defaultValue: "right",
					label: "Image Position",
					admin: {
						condition: (_, { variant } = {}) => variant === "split",
					},
					options: [
						{ label: "Left", value: "left" },
						{ label: "Right", value: "right" },
					],
				},
				{
					name: "enableOverlay",
					type: "checkbox",
					defaultValue: true,
					label: "Enable Dark Overlay",
					admin: {
						condition: (_, { variant } = {}) => variant === "fullscreen",
					},
				},
				{
					name: "gradientDirection",
					type: "select",
					defaultValue: "br",
					label: "Gradient Direction",
					admin: {
						condition: (_, { variant } = {}) => variant === "gradient",
					},
					options: [
						{ label: "To Bottom Right", value: "br" },
						{ label: "To Bottom", value: "b" },
						{ label: "To Bottom Left", value: "bl" },
						{ label: "To Right", value: "r" },
						{ label: "To Left", value: "l" },
					],
				},
				{
					name: "height",
					type: "select",
					defaultValue: "medium",
					label: "Hero Height",
					options: [
						{ label: "Small (400px)", value: "small" },
						{ label: "Medium (600px)", value: "medium" },
						{ label: "Large (800px)", value: "large" },
						{ label: "Extra Large (100vh)", value: "xl" },
					],
				},
				{
					name: "enableAnimation",
					type: "checkbox",
					defaultValue: true,
					label: "Enable Animations",
				},
			],
		},
	],
};

export { CustomHeroBlock };
