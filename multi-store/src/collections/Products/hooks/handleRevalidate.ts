"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import type {
	CollectionAfterChangeHook,
	CollectionAfterDeleteHook,
} from "payload";
import { loadConnectedHosts } from "@/lib/hostLoader";
import { multiHostRevalidator } from "@/lib/multiHostRevalidator";
import { extractObject } from "@/utils/extractObject";

/**
 * Enhanced revalidation helper that handles both local and multi-host revalidation
 */
const enhancedRevalidation = async (
	tags: string[],
	paths: string[],
	tenantId?: string,
) => {
	try {
		// Always perform local revalidation first
		for (const tag of tags) {
			try {
				revalidateTag(tag);
			} catch (error) {
				console.error(`Failed to revalidate tag ${tag}:`, error);
			}
		}

		for (const path of paths) {
			try {
				if (path.includes("[") && path.includes("]")) {
					revalidatePath(path, "page");
				} else {
					revalidatePath(path);
				}
			} catch (error) {
				console.error(`Failed to revalidate path ${path}:`, error);
			}
		}

		// Load connected hosts and perform multi-host revalidation
		try {
			await loadConnectedHosts(tenantId);
			await multiHostRevalidator.revalidateTagsAndPaths(tags, paths);
		} catch (error) {
			console.error("❌ Multi-host revalidation failed:", error);
			// Continue execution even if multi-host revalidation fails
		}
	} catch (error) {
		console.error("❌ Enhanced revalidation failed:", error);
		// Don't throw during build - just log the error
		if (process.env.NODE_ENV !== "production") {
			throw error;
		}
	}
};

/**
 * Enhanced product collection revalidation hook with multi-host support
 */
export const revalidateProduct: CollectionAfterChangeHook = async ({
	doc,
	req: { payload },
}) => {
	try {
		// Extract tenant information
		const tenant = extractObject(doc.tenant);
		const tenantDomain = tenant?.domain;
		const tenantSlug = tenant?.slug;
		const tenantId = tenant?.id;

		if (!tenantDomain && !tenantSlug) {
			payload.logger.warn(
				"No tenant domain or slug found for product revalidation",
			);
			return doc;
		}

		const productSlug = doc.slug;

		const tags = [`product_${productSlug}`];

		const paths = [`/shop/${productSlug}`, "/shop"];

		// Add domain-specific tags and paths
		if (tenantDomain) {
			tags.push(
				`products_${tenantDomain}`,
				`shop_products_${tenantDomain}`,
				`tenant_${tenantDomain}`,
			);
			paths.push(
				`/${tenantDomain}/shop/${productSlug}`,
				`/${tenantDomain}/shop`,
			);
		}

		// Add slug-specific tags and paths (if different from domain)
		if (tenantSlug && tenantSlug !== tenantDomain) {
			tags.push(
				`products_${tenantSlug}`,
				`shop_products_${tenantSlug}`,
				`tenant_${tenantSlug}`,
			);
			paths.push(`/${tenantSlug}/shop/${productSlug}`, `/${tenantSlug}/shop`);
		}

		// If product has categories, brands, or tags, add those to revalidation
		if (doc.item?.category?.slug) {
			tags.push(`products_category_${doc.item.category.slug}`);
		}
		if (doc.item?.brand?.slug) {
			tags.push(`products_brand_${doc.item.brand.slug}`);
		}
		if (doc.tags && Array.isArray(doc.tags)) {
			for (const tag of doc.tags) {
				const tagObj = extractObject(tag);
				if (tagObj?.slug) {
					tags.push(`products_tag_${tagObj.slug}`);
				}
			}
		}

		// Use enhanced revalidation for both local and multi-host
		await enhancedRevalidation(tags, paths, tenantId);

		const tenantIdentifier = tenantDomain || tenantSlug;
		payload.logger.info(
			`✅ Enhanced revalidation completed for product: ${productSlug}, tenant: ${tenantIdentifier}`,
		);
	} catch (error) {
		payload.logger.error("❌ Error in enhanced product revalidation:");
		payload.logger.error(error);
	}

	return doc;
};

/**
 * Enhanced product deletion revalidation hook with multi-host support
 */
export const revalidateProductDelete: CollectionAfterDeleteHook = async ({
	doc,
	req: { payload },
}) => {
	try {
		// Extract tenant information
		const tenant = extractObject(doc.tenant);
		const tenantDomain = tenant?.domain;
		const tenantSlug = tenant?.slug;
		const tenantId = tenant?.id;

		if (!tenantDomain && !tenantSlug) {
			payload.logger.warn(
				"No tenant domain or slug found for product deletion revalidation",
			);
			return doc;
		}

		const productSlug = doc.slug;

		const tags = ["products", "shop_products"];

		const paths = ["/shop"];

		// Add domain-specific tags and paths
		if (tenantDomain) {
			tags.push(
				`products_${tenantDomain}`,
				`shop_products_${tenantDomain}`,
				`tenant_${tenantDomain}`,
			);
			paths.push(`/${tenantDomain}/shop`);
		}

		// Add slug-specific tags and paths (if different from domain)
		if (tenantSlug && tenantSlug !== tenantDomain) {
			tags.push(
				`products_${tenantSlug}`,
				`shop_products_${tenantSlug}`,
				`tenant_${tenantSlug}`,
			);
			paths.push(`/${tenantSlug}/shop`);
		}

		// Use enhanced revalidation for both local and multi-host
		await enhancedRevalidation(tags, paths, tenantId);

		const tenantIdentifier = tenantDomain || tenantSlug;
		payload.logger.info(
			`✅ Enhanced revalidation completed after product deletion: ${productSlug}, tenant: ${tenantIdentifier}`,
		);
	} catch (error) {
		payload.logger.error("❌ Error in enhanced product deletion revalidation:");
		payload.logger.error(error);
	}

	return doc;
};
