import { lexicalEditor } from "@payloadcms/richtext-lexical";
import type { Config } from "payload";
import { defaultLexicalFeatures } from "@/lib/lexical/defaultLexicalFeatures";

const defaultLexicalEditor = (
	{ skipBlockSlugs, includeBlocksFeature } = {
		skipBlockSlugs: [],
		includeBlocksFeature: true,
	},
): Config["editor"] =>
	lexicalEditor({
		features: defaultLexicalFeatures({
			includeBlocksFeature,
			skipBlockSlugs,
		}),

		admin: {
			placeholder: "Start writing here...",
		},
	});

export { defaultLexicalEditor };
