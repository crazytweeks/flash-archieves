import { unstable_cache } from "next/cache";
import type { Where } from "payload";
import { getPayload } from "payload";
import payloadConfig from "@/payload.config";

const cachedShopDataCacheKey = (tenant: string) => `shop_data_${tenant}`;
const cachedShopDataCacheTags = (tenant: string) => [
	`shop_global_${tenant}`,
	`tenant_${tenant}`,
	"shop_global",
];
/**
 * Cached shop data fetcher with tenant-specific cache tags
 */
export const getCachedShopData = (tenant: string) =>
	unstable_cache(
		async ({ draft }: { draft?: boolean } = { draft: false }) => {
			try {
				const payload = await getPayload({ config: payloadConfig });

				const shopData = await payload.find({
					collection: "shopGlobal",
					draft,
					where: {
						or: [
							{
								"tenant.domain": {
									equals: tenant,
								},
							},
							{
								"tenant.slug": {
									equals: tenant,
								},
							},
							{
								"tenant.slug": {
									equals: tenant.replace(/\./g, ""),
								},
							},
						],
						and: [
							{
								"tenant.isActive": {
									equals: true,
								},
							},
						],
					},
					overrideAccess: false,
					limit: 1,
				});

				return shopData.docs.length > 0 ? shopData.docs[0] : null;
			} catch (error) {
				console.error("Error fetching shop data:", error);
				return null;
			}
		},
		[cachedShopDataCacheKey(tenant)],
		{
			tags: cachedShopDataCacheTags(tenant),
			revalidate: 3600, // 1 hour default
		},
	);

/**
 * Cached product fetcher by slug with tenant-specific cache tags
 */
export const getCachedProductBySlug = (productSlug: string, tenant: string) =>
	unstable_cache(
		async ({ draft }: { draft?: boolean } = { draft: false }) => {
			try {
				const payload = await getPayload({ config: payloadConfig });

				const products = await payload.find({
					collection: "products",
					draft,
					where: {
						and: [
							{
								slug: {
									equals: productSlug,
								},
							},
						],
						or: [
							{
								"tenant.slug": {
									equals: tenant,
								},
							},
							{
								"tenant.domain": {
									equals: tenant,
								},
							},
							{
								"tenant.slug": {
									equals: tenant.replace(/\./g, ""),
								},
							},
						],
					},
					limit: 1,
					depth: 3,
					overrideAccess: true,
				});

				return products.docs?.[0] || null;
			} catch (error) {
				console.error("Error fetching product:", error);
				return null;
			}
		},
		[`product_${productSlug}_${tenant}`],
		{
			tags: [
				`product_${productSlug}`,
				`products_${tenant}`,
				`tenant_${tenant}`,
				"products",
			],
			revalidate: 1800, // 30 minutes
		},
	);

export type GetCachedShopProductsFilters = {
	page?: number;
	limit?: number;
	category?: string | string[];
	brand?: string | string[];
	tag?: string | string[];
	search?: string;
	sort?: string;
};

/**
 * Cached shop products fetcher with advanced filtering and tenant-specific cache tags
 */
export const getCachedShopProducts = (
	tenant: string,
	filters: GetCachedShopProductsFilters = {},
) => {
	// Create a cache key from filters
	const filterKey = Object.entries(filters)
		.filter(([, value]) => value !== undefined && value !== "")
		.map(([key, value]) => `${key}:${value}`)
		.sort()
		.join("_");

	const cacheKey = `shop_products_${tenant}${filterKey ? `_${filterKey}` : ""}`;

	return unstable_cache(
		async ({ draft = false }: { draft?: boolean } = {}) => {
			try {
				const payload = await getPayload({ config: payloadConfig });

				const {
					page = 1,
					limit = 12,
					category,
					brand,
					tag,
					search,
					sort = "name_asc",
				} = filters;

				// Build where conditions
				const whereConditions: Where[] = [
					{
						_status: {
							in: draft ? ["published", "draft"] : ["published"],
						},
					},
				];

				// Add filters
				if (category && typeof category === "string") {
					whereConditions.push({
						"item.category.slug": {
							equals: category,
						},
					});
				} else if (Array.isArray(category) && category.length > 0) {
					whereConditions.push({
						"item.category.slug": {
							in: category,
						},
					});
				}

				if (brand && typeof brand === "string") {
					whereConditions.push({
						"item.brand.slug": {
							equals: brand,
						},
					});
				} else if (Array.isArray(brand) && brand.length > 0) {
					whereConditions.push({
						"item.brand.slug": {
							in: brand,
						},
					});
				}

				if (tag && typeof tag === "string") {
					whereConditions.push({
						"tags.slug": {
							equals: tag,
						},
					});
				} else if (Array.isArray(tag) && tag.length > 0) {
					whereConditions.push({
						"tags.slug": {
							in: tag,
						},
					});
				}

				if (search) {
					whereConditions.push({
						or: [
							{
								name: {
									contains: search,
								},
							},
							{
								description: {
									contains: search,
								},
							},
						],
					});
				}

				// Build sort
				let sortField = "name";
				let sortDirection: "asc" | "desc" = "asc";

				switch (sort) {
					case "name_desc":
						sortField = "name";
						sortDirection = "desc";
						break;
					case "price_asc":
						sortField = "price";
						sortDirection = "asc";
						break;
					case "price_desc":
						sortField = "price";
						sortDirection = "desc";
						break;
					case "created_desc":
						sortField = "createdAt";
						sortDirection = "desc";
						break;
					case "created_asc":
						sortField = "createdAt";
						sortDirection = "asc";
						break;
					default:
						sortField = "name";
						sortDirection = "asc";
				}

				const products = await payload.find({
					collection: "products",
					draft,
					where: {
						and: whereConditions,
						or: [
							{
								"tenant.slug": {
									equals: tenant,
								},
							},
							{
								"tenant.domain": {
									equals: tenant,
								},
							},
							{
								"tenant.slug": {
									equals: tenant.replace(/\./g, ""),
								},
							},
						],
					},
					page,
					limit,
					sort: `${sortDirection === "desc" ? "-" : ""}${sortField}`,
					depth: 2,
					overrideAccess: true,
				});

				return products;
			} catch (error) {
				console.error("Error fetching shop products:", error);
				return {
					docs: [],
					totalDocs: 0,
					totalPages: 0,
					page: 1,
					limit: filters.limit || 12,
					hasNextPage: false,
					hasPrevPage: false,
				};
			}
		},
		[cacheKey],
		{
			tags: [
				`shop_products_${tenant}`,
				`products_${tenant}`,
				...(filters.category ? [`products_category_${filters.category}`] : []),
				...(filters.brand ? [`products_brand_${filters.brand}`] : []),
				...(filters.tag ? [`products_tag_${filters.tag}`] : []),
				`tenant_${tenant}`,
				"shop_products",
				"products",
			],
			revalidate: 600, // 15 minutes
		},
	);
};

/**
 * Generate cache tags for shop-related data
 */
export const getShopCacheTags = (tenant: string, type?: string) => {
	const baseTags = [`tenant_${tenant}`, "shop"];

	switch (type) {
		case "global":
			return [...baseTags, `shop_global_${tenant}`, "shop_global"];
		case "products":
			return [
				...baseTags,
				`shop_products_${tenant}`,
				"shop_products",
				"products",
			];
		case "product":
			return [...baseTags, `products_${tenant}`, "products"];
		default:
			return baseTags;
	}
};

/**
 * Helper to get all shop-related cache tags for a tenant
 */
export const getAllShopCacheTagsForTenant = (tenant: string) => [
	`shop_global_${tenant}`,
	`shop_products_${tenant}`,
	`products_${tenant}`,
	`tenant_${tenant}`,
];
