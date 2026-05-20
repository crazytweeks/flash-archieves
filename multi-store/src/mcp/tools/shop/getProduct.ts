import { getPayload } from "payload";
import configPromise from "@/payload.config";
import {
	type GetProductInput,
	GetProductInputSchema,
	type GetProductOutput,
	GetProductOutputSchema,
} from "../../schemas/shopTools";
import type { MCPTool } from "../../types";
import { createSafeHandler } from "../../utils";

/**
 * Get Product Details Tool
 *
 * Retrieves detailed information about a specific product
 */
export const getProductTool: MCPTool<GetProductInput, GetProductOutput> = {
	name: "get-product",
	description:
		"Get detailed information about a specific product including inventory, pricing, and status",
	category: "shop",
	inputSchema: GetProductInputSchema,
	outputSchema: GetProductOutputSchema,
	handler: createSafeHandler(async (input, context) => {
		const { tenantId, productId } = input;

		const payload = await getPayload({ config: configPromise });

		// Fetch the product
		const product = await payload.findByID({
			collection: "products",
			id: productId,
			depth: 2,
		});

		// Verify product belongs to the requested tenant
		const productTenantId =
			typeof product.tenant === "string" ? product.tenant : product.tenant?.id;

		if (productTenantId !== tenantId) {
			throw new Error("Product not found in the specified tenant");
		}

		// Extract image URL
		const images: string[] = [];
		if (product.item && typeof product.item !== "string") {
			const itemData = product.item;
			const itemImages = itemData.media;
			if (Array.isArray(itemImages) && itemImages.length > 0) {
				const firstImage = itemImages[0];
				if (
					typeof firstImage === "object" &&
					firstImage !== null &&
					"image" in firstImage
				) {
					const imageObj = firstImage.image;
					if (typeof imageObj === "object" && imageObj !== null) {
						if ("url" in imageObj && typeof imageObj.url === "string") {
							images.push(imageObj.url);
						}
					}
				}
			}
		}

		// Extract category
		let category: string | undefined;
		if (product.item && typeof product.item !== "string") {
			const itemCategory = product.item.category;
			if (typeof itemCategory === "object" && itemCategory !== null) {
				if ("slug" in itemCategory && typeof itemCategory.slug === "string") {
					category = itemCategory.slug;
				}
			}
		}

		return {
			id: product.id,
			name: product.name || "Unnamed Product",
			description: product.description || undefined,
			price: product.pricing?.price || 0,
			currency: product.pricing?.currency || "INR",
			stockQuantity: product.inventory?.stockQuantity || 0,
			isActive: product._status === "published",
			category,
			images: images.length > 0 ? images : undefined,
			createdAt: product.createdAt || new Date().toISOString(),
			updatedAt: product.updatedAt || new Date().toISOString(),
		};
	}),
};
