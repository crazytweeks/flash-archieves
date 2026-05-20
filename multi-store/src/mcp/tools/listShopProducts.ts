import type { Where } from "payload";
import { getPayload } from "payload";
import configPromise from "@/payload.config";
import {
	type ListShopProductsInput,
	ListShopProductsInputSchema,
	type ListShopProductsOutput,
	ListShopProductsOutputSchema,
} from "../schemas";
import type { MCPTool } from "../types";

/**
 * List all shop products for a specific tenant
 */
export const listShopProductsTool: MCPTool<
	ListShopProductsInput,
	ListShopProductsOutput
> = {
	name: "list-shop-products",
	description:
		"List all products in a tenant's shop with filtering and pagination support",
	category: "shop",
	inputSchema: ListShopProductsInputSchema,
	outputSchema: ListShopProductsOutputSchema,
	handler: async (input) => {
		const { tenantId, filters, pagination } = input;

		// Simple read access - no user validation required
		const payload = await getPayload({ config: configPromise });

		// Build query conditions with proper typing
		const whereClause: Where = {
			tenant: { equals: tenantId },
		};

		// Apply filters
		if (filters) {
			if (filters.isActive !== undefined) {
				whereClause._status = {
					equals: filters.isActive ? "published" : "draft",
				};
			}

			if (filters.hasStock !== undefined) {
				if (filters.hasStock) {
					whereClause["inventory.stockQuantity"] = { greater_than: 0 };
				} else {
					whereClause["inventory.stockQuantity"] = { equals: 0 };
				}
			}

			if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
				const priceCondition: Record<string, number> = {};
				if (filters.minPrice !== undefined) {
					priceCondition.greater_than_equal = filters.minPrice;
				}
				if (filters.maxPrice !== undefined) {
					priceCondition.less_than_equal = filters.maxPrice;
				}
				whereClause["pricing.price"] = priceCondition;
			}

			if (filters.search) {
				whereClause.or = [
					{ name: { contains: filters.search } },
					{ description: { contains: filters.search } },
					{ "item.name": { contains: filters.search } },
				];
			}

			if (filters.category) {
				whereClause["item.category.slug"] = { equals: filters.category };
			}
		}

		// Set pagination defaults
		const page = pagination?.page ?? 1;
		const limit = pagination?.limit ?? 20;
		const sort = pagination?.sort ?? "updatedAt";
		const order = pagination?.order ?? "desc";

		// Fetch products
		const result = await payload.find({
			collection: "products",
			where: whereClause,
			page,
			limit,
			sort: `${order === "desc" ? "-" : ""}${sort}`,
			depth: 2,
		});

		// Fetch tenant information
		const tenant = await payload.findByID({
			collection: "tenants",
			id: tenantId,
		});

		// Transform products to summary format
		const products = result.docs.map((product) => {
			// Handle both direct fields and item-inherited fields
			const getName = () => {
				if (
					product.useItemFields &&
					product.item &&
					typeof product.item === "object" &&
					"name" in product.item
				) {
					return product.item.name as string;
				}
				return product.name || "Untitled Product";
			};

			const getImages = () => {
				const images: Array<{ id: string; url: string; alt?: string }> = [];

				if (
					product.useItemMedia &&
					product.item &&
					typeof product.item === "object" &&
					"images" in product.item
				) {
					const itemImages = product.item.images as Array<{
						id: string;
						url: string;
						alt?: string;
					}>;
					if (Array.isArray(itemImages)) {
						images.push(...itemImages);
					}
				}

				return images.length > 0 ? images : undefined;
			};

			const getCategory = () => {
				if (
					product.item &&
					typeof product.item === "object" &&
					"category" in product.item
				) {
					const category = product.item.category;
					if (
						category &&
						typeof category === "object" &&
						"id" in category &&
						"name" in category &&
						"slug" in category
					) {
						return {
							id: category.id as string,
							name: category.name as string,
							slug: category.slug as string,
						};
					}
				}
				return undefined;
			};

			return {
				id: product.id,
				title: getName(),
				slug: product.slug || "",
				price: product.pricing?.price || 0,
				currency: product.pricing?.currency || "INR",
				stockCount: product.inventory?.stockQuantity || 0,
				isActive: product._status === "published",
				category: getCategory(),
				images: getImages(),
				createdAt: product.createdAt,
				updatedAt: product.updatedAt,
			};
		});

		return {
			products,
			pagination: {
				page,
				limit,
				total: result.totalDocs,
				pages: result.totalPages,
				hasNextPage: result.hasNextPage,
				hasPrevPage: result.hasPrevPage,
			},
			filters,
			tenant: {
				id: tenant.id,
				name: tenant.name as string,
				slug: tenant.slug as string,
				domain: tenant.domain as string | undefined,
			},
		};
	},
};
