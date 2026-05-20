import { getPayload, type Where } from "payload";
import payloadConfig from "@/payload.config";
import type { Product, ProductsGalleryBlockProps } from "@/payload-types";

export async function fetchProductsFromPayload(
	config: Pick<ProductsGalleryBlockProps, "filter">,
): Promise<Product[]> {
	const client = await getPayload({ config: payloadConfig });
	const {
		filter: {
			categories,
			tags,
			featured,
			minPrice,
			maxPrice,
			sort,
			limit = 8,
		} = {},
	} = config;

	// Build query
	let query: Where = {};
	if (featured) {
		query = {
			...query,
			isFeatured: {
				equals: true,
			},
		};
	}
	if (categories?.length) {
		query = {
			...query,
			["or"]: [
				...(query.or || []),
				...categories.map((cat) => ({ "item.category": { equals: cat } })),
			],
		};
	}
	if (tags?.length) {
		query = {
			...query,
			tags: {
				in: [...tags],
			},
		};
	}
	if (minPrice) {
		query = {
			...query,
			["pricing.price"]: { greater_than_equal: minPrice },
		};
	}
	if (maxPrice) {
		query = {
			...query,
			["pricing.price"]: { less_than_equal: maxPrice },
		};
	}

	// Sorting
	let sortBy = "createdAt";
	let sortOrder = "-";
	if (sort === "price-asc") {
		sortBy = "price";
		sortOrder = "";
	}
	if (sort === "price-desc") {
		sortBy = "price";
		sortOrder = "-";
	}
	if (sort === "name-asc") {
		sortBy = "name";
		sortOrder = "";
	}
	if (sort === "name-desc") {
		sortBy = "name";
		sortOrder = "-";
	}

	const mergedCommonKeys = query.and
		? query.and.map((condition) => Object.keys(condition)[0])
		: [];
	if (!mergedCommonKeys.includes("status")) {
		query = {
			...query,
			_status: { equals: "published" },
		};
	}

	// Fetch from Payload
	const res = await client
		.find({
			collection: "products",
			where: query,
			sort: [`${sortOrder}${sortBy}`],
			limit: limit ?? 0,
		})
		.catch((err) => {
			console.error("Error fetching products:", err);
			return null;
		});

	return res?.docs ?? [];
}
