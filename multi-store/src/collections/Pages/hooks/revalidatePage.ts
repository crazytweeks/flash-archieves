import type {
	CollectionAfterChangeHook,
	CollectionAfterDeleteHook,
} from "payload";
// Removed "server-only" to allow Payload type generation in non-Next runtime contexts.

import type { Page } from "@/payload-types";
import { extractObject } from "@/utils/extractObject";

export const revalidatePage: CollectionAfterChangeHook<Page> = async ({
	doc,
	previousDoc,
	req: { payload, context },
}) => {
	let revalidatePathFn: ((path: string) => void) | undefined;
	let revalidateTagFn: ((tag: string) => void) | undefined;
	try {
		const mod = await import("next/cache");
		revalidatePathFn = mod.revalidatePath;
		revalidateTagFn = mod.revalidateTag;
	} catch (e) {
		payload.logger.error("Failed to load next/cache for revalidation", e);
	}
	if (!context.disableRevalidate && doc) {
		const tenant = extractObject(doc.tenant);
		if (!tenant || !tenant.isActive) {
			return payload.logger.error("Tenant not found in page document", { doc });
		}

		const { domain, slug: tenantSlug, addonDomains } = tenant;
		const tenantPaths = [
			domain,
			tenantSlug,
			...(addonDomains?.map((d) => d.domain) || []),
		].filter(Boolean);
		const tenantWithoutDuplicates = Array.from(new Set(tenantPaths)).filter(
			(v) => typeof v === "string",
		);

		if (doc._status === "published") {
			// Revalidate the new path for the published page
			const path = doc.slug === "home" ? "/" : `/${doc.slug}`;

			tenantWithoutDuplicates.forEach((tenantPath) => {
				const fullPath = tenantPath ? `/${tenantPath}${path}` : path;
				payload.logger.info(`Revalidating new page at path: ${fullPath}`);
				revalidatePathFn?.(fullPath);
			});
			revalidateTagFn?.("pages-sitemap");
		}

		// If the page was previously published, we need to revalidate the old path
		if (previousDoc?._status === "published" && doc._status !== "published") {
			// const oldPath =
			// 	previousDoc.slug === "home" ? "/" : `/${previousDoc.slug}`;

			// payload.logger.info(`Revalidating old page at path: ${oldPath}`);

			// revalidatePath(oldPath);

			tenantWithoutDuplicates.forEach((tenantPath) => {
				const oldPath = tenantPath
					? `/${tenantPath}/${previousDoc.slug}`
					: `/${previousDoc.slug}`;
				payload.logger.info(`Revalidating old page at path: ${oldPath}`);
				revalidatePathFn?.(oldPath);
			});
			revalidateTagFn?.("pages-sitemap");
		}
	}
	return doc;
};

export const revalidatePageDelete: CollectionAfterDeleteHook<Page> = async ({
	doc,
	req: { context, payload },
}) => {
	let revalidatePathFn: ((path: string) => void) | undefined;
	let revalidateTagFn: ((tag: string) => void) | undefined;
	try {
		const mod = await import("next/cache");
		revalidatePathFn = mod.revalidatePath;
		revalidateTagFn = mod.revalidateTag;
	} catch (e) {
		payload.logger.error("Failed to load next/cache for revalidation", e);
	}
	if (!context.disableRevalidate) {
		const path = doc?.slug === "home" ? "/" : `/${doc?.slug}`;
		revalidatePathFn?.(path);
		revalidateTagFn?.("pages-sitemap");
	}

	return doc;
};
