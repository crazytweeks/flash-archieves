import {
	AlignFeature,
	BlockquoteFeature,
	BoldFeature,
	ChecklistFeature,
	FixedToolbarFeature,
	HeadingFeature,
	HorizontalRuleFeature,
	IndentFeature,
	InlineCodeFeature,
	InlineToolbarFeature,
	ItalicFeature,
	ParagraphFeature,
	RelationshipFeature,
	StrikethroughFeature,
	SubscriptFeature,
	SuperscriptFeature,
	UnderlineFeature,
	UploadFeature,
} from "@payloadcms/richtext-lexical";
import { TextColorFeature } from "@/components/RichText/features/textColor/feature.server";
import { TextLineHeightFeature } from "@/components/RichText/features/textLineHeight/feature.server";
import { TextSizeFeature } from "@/components/RichText/features/textSize/feature.server";

const lexicalFeatures = [
	FixedToolbarFeature(),
	HeadingFeature({ enabledHeadingSizes: ["h1", "h2", "h3", "h4", "h5", "h6"] }),
	BoldFeature(),
	UnderlineFeature(),
	AlignFeature(),
	UploadFeature(),
	ChecklistFeature(),
	ParagraphFeature(),
	HorizontalRuleFeature(),
	ItalicFeature(),

	// TreeViewFeature(),
	// OrderedListFeature(),

	IndentFeature(),
	BlockquoteFeature(),
	SubscriptFeature(),
	SuperscriptFeature(),
	InlineToolbarFeature(),
	RelationshipFeature({
		maxDepth: 3,
		enabledCollections: ["pages", "posts"],
	}),

	// HTMLConverterFeature(),
	InlineCodeFeature(),
	StrikethroughFeature(),
	UnderlineFeature(),

	TextColorFeature({
		colors: ["#FFFFFF", "#000000", "#FF0000", "#00FF00", "#0000FF"],
	}),
	TextSizeFeature(),
	TextLineHeightFeature(),

	// FullscreenEditorFeature(),
];

export { lexicalFeatures };
