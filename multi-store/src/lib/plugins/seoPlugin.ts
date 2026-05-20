import { seoPlugin } from "@payloadcms/plugin-seo";
import type {
	GenerateDescription,
	GenerateImage,
	GenerateTitle,
	GenerateURL,
} from "@payloadcms/plugin-seo/types";
// import type { Page, Post } from "@/payload-types";
import { Products } from "@/collections/Products";
import type { Page, Post, Product } from "@/payload-types";
import { extractObject } from "@/utils/extractObject";
import { getObjectFromId } from "@/utils/getObjectFromId";
import { getServerSideURL } from "@/utils/getURL";
import { getOpenAIClient } from "../ai";

type DefautCollection = Partial<
	| Page
	| Post
	| Product
	| {
			title?: string;
			slug?: string;
	  }
>;

const generateTitle: GenerateTitle<DefautCollection> = async ({
	doc,
	collectionSlug,
	collectionConfig,
}) => {
	let returningTitle = "Document";
	if (collectionSlug === Products.slug) {
		returningTitle =
			"name" in doc && doc.name
				? doc.name
				: "item" in doc && doc.item
					? (extractObject(doc.item)?.name ?? "Product")
					: "Product";
	}

	if (collectionSlug === "pages" || collectionSlug === "posts") {
		returningTitle = "title" in doc && doc.title ? doc.title : "Document";
	}

	const ai = getOpenAIClient();

	if (ai) {
		const title = await ai.responses.create({
			model: "gpt-5-mini",
			instructions: `You are a SEO expert. Create an SEO friendly title for the given document. The title should be catchy and relevant to the content of the document. The title should be unique and should not be similar to the collection name: ${collectionConfig?.labels?.singular ?? collectionSlug}. The title should be max 60 characters long. If the document has a title field, use that as the base for the SEO title. If not, use other relevant fields from the document to create the title. This should be between 50 and 60 characters.`,
			input: `Generate an seo title for a ${collectionSlug} document with the following data: ${JSON.stringify(
				doc,
			)}`,
			reasoning: {
				effort: "minimal",
			},
			store: false,
		});

		if (title?.output_text) {
			returningTitle = title.output_text;
		}
	}

	return returningTitle;
};

const generateURL: GenerateURL<DefautCollection> = ({ doc }) => {
	const url = getServerSideURL();

	return doc?.slug ? `${url}/${doc.slug}` : url;
};

const generateDescription: GenerateDescription = async ({
	doc,
	collectionSlug,
}) => {
	const ai = getOpenAIClient();

	if (!ai) {
		return `Default description for ${collectionSlug}`;
	}

	const description = await ai.responses.create({
		model: "gpt-5-nano",
		instructions: `You are a SEO expert. Create an SEO friendly meta description for the given document. 
		The description should be catchy and relevant to the content of the document. 
		The description should be unique and should not be similar to the collection name: ${collectionSlug}. 
		The description should be max 160 characters long. 
		If the document has a description field, use that as the base for the SEO description. 
		If not, use other relevant fields from the document to create the description. 
		This should be between 100 and 150 characters`,
		input: `Generate an seo description for a ${collectionSlug} document with the following data: ${JSON.stringify(
			doc,
		)}`,
		reasoning: {
			effort: "minimal",
		},
		store: false,
	});

	return description.output_text;
};

const generateImage: GenerateImage<Product> = async ({
	doc,
	collectionSlug,
}) => {
	if (collectionSlug !== Products.slug) return "";

	if (!doc) return "";
	const document = extractObject(doc);
	const useImage = document?.useItemMedia
		? await getObjectFromId(document?.item, collectionSlug)
		: doc;
	const firstImage = useImage?.media?.[0];

	return firstImage ? (extractObject(firstImage)?.thumbnailURL ?? "") : "";
};

const seoCMSPlugin = () =>
	seoPlugin({
		generateTitle,
		generateURL,
		generateDescription,
		generateImage,
		uploadsCollection: "media",
		// collections: ["pages", "posts", Products.slug],
		interfaceName: "SEO",
		tabbedUI: true,
	});

export { seoCMSPlugin };
