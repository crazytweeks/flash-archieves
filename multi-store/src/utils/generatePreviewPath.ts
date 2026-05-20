import type { CollectionSlug, PayloadRequest } from "payload";
import type { Tenant } from "@/payload-types";

const collectionPrefixMap: Partial<Record<CollectionSlug, string>> = {
	// posts: "/posts",
	pages: "",
	tenants: "/tenants",
	// shop: "/shop",
};

type Props = {
	collection: keyof typeof collectionPrefixMap;
	slug: string;
	req: PayloadRequest;
	tenant?: Tenant | string;
	data?: unknown;
};

export const generatePreviewPath = ({ collection, slug, tenant }: Props) => {
	const tenantId =
		typeof tenant === "string" ? tenant : (tenant?.id ?? undefined);
	const path = `/${collectionPrefixMap[collection] ? `${collectionPrefixMap[collection]}/${slug}` : slug}`;

	const encodedParams = new URLSearchParams({
		slug,
		collection,
		path,
		tenant: tenantId || "",
		previewSecret: process.env.PREVIEW_SECRET || "",
	});

	const url = `/next/preview?${encodedParams.toString()}`;

	return url;
};
