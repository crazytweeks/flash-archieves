import { revalidatePath, revalidateTag } from "next/cache";
import type {
	CollectionAfterChangeHook,
	CollectionAfterDeleteHook,
	GlobalAfterChangeHook,
} from "payload";
import { loadConnectedHosts } from "@/lib/hostLoader";
import { multiHostRevalidator } from "@/lib/multiHostRevalidator";
import type { ItemBrand, Tenant } from "@/payload-types";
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
 * Enhanced shop revalidation hook with tenant-specific cache invalidation and multi-host support
 */
export const revalidateShopGlobal: GlobalAfterChangeHook = async ({
	doc,
	req: { payload },
}) => {
	try {
		// Extract tenant information
		const tenant = extractObject(doc.tenant);
		const tenantId = tenant?.id;
		const tenantDomain = tenant?.domain;
		const tenantSlug = tenant?.slug;

		if (!tenantDomain && !tenantSlug) {
			payload.logger.warn(
				"No tenant domain or slug found for shop global revalidation",
			);
			return doc;
		}

		// Generate tags and paths for both domain and slug (if they exist)
		const tags = ["shop_global", "shop"];
		const paths = ["/shop", "/shop/[item]"];

		// Add domain-specific tags and paths
		if (tenantDomain) {
			tags.push(
				`shop_global_${tenantDomain}`,
				`shop_products_${tenantDomain}`,
				`products_${tenantDomain}`,
				`tenant_${tenantDomain}`,
			);
			paths.push(`/${tenantDomain}/shop`, `/${tenantDomain}/shop/[item]`);
		}

		// Add slug-specific tags and paths (if different from domain)
		if (tenantSlug && tenantSlug !== tenantDomain) {
			tags.push(
				`shop_global_${tenantSlug}`,
				`shop_products_${tenantSlug}`,
				`products_${tenantSlug}`,
				`tenant_${tenantSlug}`,
			);
			paths.push(`/${tenantSlug}/shop`, `/${tenantSlug}/shop/[item]`);
		}

		// Use enhanced revalidation for both local and multi-host
		await enhancedRevalidation(tags, paths, tenantId);

		const tenantIdentifier = tenantDomain || tenantSlug;
		payload.logger.info(
			`✅ Enhanced revalidation completed for shop global, tenant: ${tenantIdentifier}`,
		);
	} catch (error) {
		payload.logger.error("❌ Error in enhanced shop global revalidation:");
		payload.logger.error(error);
	}

	return doc;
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

/**
 * Enhanced item collection revalidation hook with multi-host support
 */
export const revalidateItem: CollectionAfterChangeHook = async ({
	doc,
	req: { payload },
}) => {
	try {
		// When an item changes, we need to revalidate all products that reference it
		const itemSlug = doc.slug;
		if (!itemSlug) {
			payload.logger.warn("⚠️ Item revalidation skipped: no slug found");
			return doc;
		}

		const tags = ["products", "shop_products", `item_${itemSlug}`];
		const paths = ["/shop"];

		// If the item has category or brand changes, invalidate those filters
		if (doc.category?.slug) {
			tags.push(`products_category_${doc.category.slug}`);
		}
		if (doc.brand?.slug) {
			tags.push(`products_brand_${doc.brand.slug}`);
		}

		// Use enhanced revalidation for both local and multi-host
		// Note: Items aren't tenant-specific, so we revalidate globally
		await enhancedRevalidation(tags, paths);

		payload.logger.info(
			`✅ Enhanced revalidation completed for item: ${itemSlug}`,
		);
	} catch (error) {
		payload.logger.error("❌ Error in enhanced item revalidation:");
		payload.logger.error(error);
	}

	return doc;
};

/**
 * Enhanced category revalidation hook with multi-host support
 */
export const revalidateCategory: CollectionAfterChangeHook = async ({
	doc,
	req: { payload },
}) => {
	try {
		const categorySlug = doc.slug;

		const tags = [
			`products_category_${categorySlug}`,
			`category_${categorySlug}`,
			"categories",
			"products",
			"shop_products",
		];

		const paths = ["/shop"];

		// Use enhanced revalidation for both local and multi-host
		// Note: Categories aren't tenant-specific, so we revalidate globally
		await enhancedRevalidation(tags, paths);

		payload.logger.info(
			`✅ Enhanced revalidation completed for category: ${categorySlug}`,
		);
	} catch (error) {
		payload.logger.error("❌ Error in enhanced category revalidation:");
		payload.logger.error(error);
	}

	return doc;
};

/**
 * Enhanced brand revalidation hook with multi-host support
 */
export const revalidateBrand: CollectionAfterChangeHook<ItemBrand> = async ({
	doc,
	req: { payload },
}) => {
	try {
		const brandSlug = doc.slug;

		const tags = [
			`products_brand_${brandSlug}`,
			`brand_${brandSlug}`,
			"brands",
			"products",
			"shop_products",
		];

		const paths = ["/shop"];

		// Use enhanced revalidation for both local and multi-host
		// Note: Brands aren't tenant-specific, so we revalidate globally
		await enhancedRevalidation(tags, paths);

		payload.logger.info(
			`✅ Enhanced revalidation completed for brand: ${brandSlug}`,
		);
	} catch (error) {
		payload.logger.error("❌ Error in enhanced brand revalidation:");
		payload.logger.error(error);
	}

	return doc;
};

/**
 * Enhanced tenant revalidation hook with multi-host support - invalidates all tenant-specific caches
 */
export const revalidateTenant: CollectionAfterChangeHook<Tenant> = async ({
	doc,
	req: { payload },
}) => {
	try {
		const tenantDomain = doc.domain;
		const tenantSlug = doc.slug;
		const tenantId = doc.id;

		if (!tenantDomain && !tenantSlug) {
			payload.logger.warn(
				"No tenant domain or slug found for tenant revalidation",
			);
			return doc;
		}

		const tags: string[] = [];
		const paths: string[] = [];

		// Add domain-specific tags and paths
		if (tenantDomain) {
			tags.push(
				`tenant_${tenantDomain}`,
				`shop_global_${tenantDomain}`,
				`shop_products_${tenantDomain}`,
				`products_${tenantDomain}`,
				`tenant_settings_${tenantDomain}`,
			);
			paths.push(`/${tenantDomain}`);
		}

		// Add slug-specific tags and paths (if different from domain)
		if (tenantSlug && tenantSlug !== tenantDomain) {
			tags.push(
				`tenant_${tenantSlug}`,
				`shop_global_${tenantSlug}`,
				`shop_products_${tenantSlug}`,
				`products_${tenantSlug}`,
				`tenant_settings_${tenantSlug}`,
			);
			paths.push(`/${tenantSlug}`);
		}

		// Use enhanced revalidation for both local and multi-host
		await enhancedRevalidation(tags, paths, tenantId);

		const tenantIdentifier = tenantDomain || tenantSlug;
		payload.logger.info(
			`✅ Enhanced revalidation completed for all caches, tenant: ${tenantIdentifier}`,
		);
	} catch (error) {
		payload.logger.error("❌ Error in enhanced tenant revalidation:");
		payload.logger.error(error);
	}

	return doc;
};

/**
 * Enhanced utility function to manually revalidate all shop caches for a tenant
 */
export const revalidateAllShopCaches = async (tenantIdentifier: string) => {
	try {
		const tags = [
			`tenant_${tenantIdentifier}`,
			`shop_global_${tenantIdentifier}`,
			`shop_products_${tenantIdentifier}`,
			`products_${tenantIdentifier}`,
			"shop_global",
			"shop_products",
			"products",
		];

		const paths = [`/${tenantIdentifier}/shop`, "/shop"];

		// Use enhanced revalidation for both local and multi-host
		await enhancedRevalidation(tags, paths);

		console.log(
			`✅ Enhanced manual revalidation completed for all shop caches, tenant: ${tenantIdentifier}`,
		);
	} catch (error) {
		console.error(
			"❌ Error in enhanced manual shop cache revalidation:",
			error,
		);
	}
};
