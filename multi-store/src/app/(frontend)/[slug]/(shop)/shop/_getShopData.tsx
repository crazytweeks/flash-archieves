import type { Where } from "payload";
import { getPayload } from "payload";
import payloadConfig from "@/payload.config";
import type { ShopGlobal } from "@/payload-types";

export const getShopData = async (
	tenant: string,
	{ draft }: { draft?: boolean } = { draft: false },
): Promise<ShopGlobal | null> => {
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

		if (shopData.docs.length > 0) {
			return shopData.docs[0];
		} else {
			return null;
		}
	} catch (error) {
		console.error("Error fetching shop data:", error);
		return null;
	}
};

export const getProductBySlug = async (
	productSlug: string,
	tenant: string,
	{ draft }: { draft?: boolean } = { draft: false },
) => {
	try {
		const payload = await getPayload({ config: payloadConfig });

		const products = await payload.find({
			collection: "products",
			where: {
				and: [
					{
						slug: {
							equals: productSlug,
						},
					},
					{
						status: {
							in: draft ? ["published", "draft"] : ["published"],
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
};

export const getShopProducts = async (
	tenant: string,
	{
		page = 1,
		limit = 12,
		category,
		brand,
		tag,
		search,
		sort = "name_asc",
		draft = false,
	}: {
		page?: number;
		limit?: number;
		category?: string;
		brand?: string;
		tag?: string;
		search?: string;
		sort?: string;
		draft?: boolean;
	} = {},
) => {
	try {
		const payload = await getPayload({ config: payloadConfig });

		// Build where conditions
		const whereConditions: Where[] = [
			{
				status: {
					in: draft ? ["published", "draft"] : ["published"],
				},
			},
		];

		// Add category filter (derive via related Item)
		if (category) {
			whereConditions.push({
				"item.category.slug": {
					equals: category,
				},
			});
		}

		// Add brand filter (derive via related Item)
		if (brand) {
			whereConditions.push({
				"item.brand.slug": {
					equals: brand,
				},
			});
		}

		// Add tag filter
		if (tag) {
			whereConditions.push({
				"tags.slug": {
					equals: tag,
				},
			});
		}

		// Add search filter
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

		// Build sort conditions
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

		// Add tenant filter
		whereConditions.push({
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
		});

		const products = await payload.find({
			collection: "products",
			where: {
				and: whereConditions,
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
			limit,
			hasNextPage: false,
			hasPrevPage: false,
		};
	}
};
