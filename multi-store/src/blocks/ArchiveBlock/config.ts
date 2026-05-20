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

export const ArchiveBlock: Block = {
	slug: "archiveBlock",
	interfaceName: "ArchiveBlockProps",
	fields: [
		{
			name: "introContent",
			type: "richText",
			editor: lexicalEditor({
				features: ({ defaultFeatures }) => {
					return [
						...defaultFeatures,
						HeadingFeature({ enabledHeadingSizes: ["h1", "h2", "h3", "h4"] }),
						FixedToolbarFeature(),
						InlineToolbarFeature(),
						TextColorFeature(),
						TextFontFamilyFeature(),
						TextLetterSpacingFeature(),
					];
				},
			}),
			label: "Intro Content",
		},
		{
			name: "populateBy",
			type: "select",
			defaultValue: "collection",
			options: [
				{
					label: "Collection",
					value: "collection",
				},
				{
					label: "Individual Selection",
					value: "selection",
				},
			],
		},
		{
			name: "relationTo",
			type: "select",
			admin: {
				condition: (_, siblingData) => siblingData.populateBy === "collection",
			},
			defaultValue: "posts",
			label: "Collections To Show",
			options: [
				{
					label: "Posts",
					value: "posts",
				},
			],
		},
		{
			name: "categories",
			type: "relationship",
			admin: {
				condition: (_, siblingData) => siblingData.populateBy === "collection",
			},
			hasMany: true,
			label: "Categories To Show",
			relationTo: "posts-categories",
		},
		{
			name: "limit",
			type: "number",
			admin: {
				condition: (_, siblingData) => siblingData.populateBy === "collection",
				step: 1,
			},
			defaultValue: 10,
			label: "Limit",
		},
		{
			name: "selectedDocs",
			type: "relationship",
			admin: {
				condition: (_, siblingData) => siblingData.populateBy === "selection",
			},
			hasMany: true,
			label: "Selection",
			relationTo: ["posts"],
		},
	],
	labels: {
		plural: "Archives",
		singular: "Archive",
	},
};
