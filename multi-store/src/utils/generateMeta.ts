import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { getPayload, type Payload } from "payload";
import payloadConfig from "@/payload.config";
import type { Config, Media, Page, Post } from "../payload-types";
import { extractObject } from "./extractObject";
import { getServerSideURL } from "./getURL";
import { mergeOpenGraph } from "./mergeOpenGraph";

type DocType = Partial<Page> | Partial<Post> | null;

const getImageURL = (image?: Media | Config["db"]["defaultIDType"] | null) => {
	const serverUrl = getServerSideURL();

	const defaultUrl = `${serverUrl}/flash-meta-image.png`;

	if (image && typeof image === "object" && "url" in image) {
		const ogImage = image.sizes?.large || image;
		return ogImage.url ? ogImage.url : defaultUrl;
	}

	return defaultUrl;
};

type GetDocAuthorsArgs = {
	doc?: DocType;
	payload?: Payload;
	draft?: boolean;
};

const getDocAuthors = async (
	args: GetDocAuthorsArgs | undefined,
): Promise<Metadata["authors"]> => {
	const { doc, payload, draft } = args || {};

	if (!payload && typeof doc?.authors === "object") {
		return doc?.authors?.map((author) => {
			const authorData = extractObject(author);
			return {
				name: authorData?.name,
			};
		});
	}

	if (
		doc?.authors &&
		Array.isArray(doc?.authors) &&
		doc?.authors.length > 0 &&
		payload
	) {
		const authorsList = doc?.authors;

		const authors = await Promise.all(
			authorsList.map(async (author) => {
				const authorData =
					extractObject(author) ??
					(await payload.findByID({
						collection: "users",
						id: typeof author === "string" ? author : author?.id || "",
						draft,
					}));

				return {
					name: authorData?.name,
				};
			}),
		);

		return authors;
	}

	return [];
};

export const generateMeta = async (args: {
	doc: DocType | null;
	tenant?: string;
}): Promise<Metadata> => {
	const { doc, tenant } = args || {};
	const { isEnabled: draft } = await draftMode();

	if (!doc) {
		return {
			title: "Flash CMS",
			description: "Flash CMS Website",
		};
	}

	try {
		const tenantId =
			typeof doc?.tenant === "string" ? doc.tenant : doc?.tenant?.id;
		const payload = await getPayload({
			config: payloadConfig,
		});
		const tenantData = await payload.findByID({
			collection: "tenants",
			id: tenantId || "",
			draft,
			select: {
				siteLogo: true,
				siteFavicon: true,
				siteName: true,
				siteDescription: true,
				allowPublicRead: true,
			},
		});

		const tenantFavicon = extractObject(tenantData?.siteFavicon);
		// const tenantLogo = extractObject(tenantData?.siteLogo);
		const tenantName = tenantData?.siteName || "Flash CMS";
		const tenantDescription =
			tenantData?.siteDescription || "Flash CMS Website";

		const ogImage = getImageURL(doc?.meta?.image);
		const faviconPath =
			tenantFavicon?.url || `/images/favicons/${tenant}-icon.png`; // Example dynamic path

		const title = doc?.meta?.title
			? `${doc?.meta?.title} | ${tenantName ?? "Flash CMS"}`
			: "Flash CMS";

		const metadata: Metadata = {
			description: doc?.meta?.description || tenantDescription,
			openGraph: mergeOpenGraph({
				description: doc?.meta?.description || tenantDescription,
				images: ogImage
					? [
							{
								url: ogImage,
							},
						]
					: undefined,
				title: title || tenantName || "Flash CMS",
				url: Array.isArray(doc?.slug) ? doc?.slug.join("/") : "/",
			}),
			title: title || tenantName || "Flash CMS",
			icons: {
				icon: faviconPath,
				shortcut: faviconPath,
				apple: faviconPath,
			},
			authors: await getDocAuthors({
				doc: doc,
				payload,
			}),
		};

		return metadata;
	} catch (_error) {
		// console.error("Error generating metadata:", error);
		const metadata: Metadata = {
			title: "Flash CMS",
			description: "Flash CMS Website",
		};

		return metadata;
	}
};
