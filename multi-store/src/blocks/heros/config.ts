import { TextColorFeature } from "@/components/RichText/features/textColor/feature.server";
import { TextFontFamilyFeature } from "@/components/RichText/features/textFontFamily/feature.server";
import { TextLetterSpacingFeature } from "@/components/RichText/features/textLetterSpacing/feature.server";
import { linkGroup } from "@/fields/linkGroup";
import { PayloadAiPluginLexicalEditorFeature } from "@ai-stack/payloadcms";
import {
	FixedToolbarFeature,
	HeadingFeature,
	InlineToolbarFeature,
	lexicalEditor,
} from "@payloadcms/richtext-lexical";
import type { TabsField } from "payload";

export const hero: TabsField["tabs"][number] = {
	name: "hero",
	label: "Hero",
	fields: [
		{
			name: "type",
			type: "select",
			defaultValue: "lowImpact",
			label: "Type",
			options: [
				{
					label: "None",
					value: "none",
				},
				{
					label: "High Impact",
					value: "highImpact",
				},
				{
					label: "Medium Impact",
					value: "mediumImpact",
				},
				{
					label: "Low Impact",
					value: "lowImpact",
				},
			],
			required: true,
		},
		{
			name: "layout",
			type: "select",
			defaultValue: "overlay",
			label: "Layout Style",
			admin: {
				condition: (_, { type } = {}) =>
					["highImpact", "mediumImpact"].includes(type),
			},
			options: [
				{
					label: "Overlay - Content over image",
					value: "overlay",
				},
				{
					label: "Split - Content beside image",
					value: "split",
				},
				{
					label: "Stacked - Image on top, content below",
					value: "stacked",
				},
				{
					label: "Centered - Centered content with background",
					value: "centered",
				},
			],
			required: true,
		},
		{
			name: "richText",
			type: "richText",
			editor: lexicalEditor({
				features: ({ defaultFeatures }) => {
					return [
						...defaultFeatures,
						HeadingFeature({
							enabledHeadingSizes: ["h1", "h2", "h3", "h4"],
						}),
						FixedToolbarFeature(),
						InlineToolbarFeature(),

						TextColorFeature(),
						TextFontFamilyFeature(),
						TextLetterSpacingFeature(),
					];
				},
			}),
			label: false,
			admin: {
				condition: (_, { type } = {}) => type !== "none",
			},
		},
		linkGroup({
			overrides: {
				maxRows: 2,
			},
		}),
		{
			name: "media",
			type: "upload",
			admin: {
				condition: (_, { type } = {}) =>
					["highImpact", "mediumImpact"].includes(type),
			},
			relationTo: "media",
			required: true,
		},
		{
			name: "settings",
			type: "group",
			label: "Design Settings",
			admin: {
				condition: (_, { type } = {}) =>
					["highImpact", "mediumImpact"].includes(type),
			},
			fields: [
				{
					name: "contentAlignment",
					type: "select",
					defaultValue: "left",
					label: "Horizontal Content Alignment",
					options: [
						{
							label: "Left",
							value: "left",
						},
						{
							label: "Center",
							value: "center",
						},
						{
							label: "Right",
							value: "right",
						},
						{
							label: "Justify",
							value: "justify",
						},
					],
				},
				{
					name: "verticalAlignment",
					type: "select",
					defaultValue: "center",
					label: "Vertical Content Placement",
					admin: {
						condition: ({ hero }) =>
							["overlay", "split", "stacked", "centered"].includes(hero.layout),
					},
					options: [
						{
							label: "Top",
							value: "top",
						},
						{
							label: "Center",
							value: "center",
						},
						{
							label: "Bottom",
							value: "bottom",
						},
					],
				},
				{
					name: "enableOverlay",
					type: "checkbox",
					defaultValue: true,
					label: "Enable dark overlay on image",
					admin: {
						condition: ({ hero }) =>
							hero.layout === "overlay" || hero.layout === "centered",
					},
				},
				{
					name: "height",
					type: "select",
					defaultValue: "medium",
					label: "Hero Height",
					options: [
						{
							label: "Small (50vh)",
							value: "small",
						},
						{
							label: "Medium (70vh)",
							value: "medium",
						},
						{
							label: "Large (90vh)",
							value: "large",
						},
						{
							label: "Full Screen (100vh)",
							value: "full",
						},
					],
				},
			],
		},
	],
};
