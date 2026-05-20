"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import type { TenantData } from "../types";

interface RevalidationRequest {
	tags?: string[];
	paths?: string[];
	tenantId: string;
}

interface RevalidationResult {
	success: boolean;
	message: string;
	details?: {
		tags?: { tag: string; success: boolean; error?: string }[];
		paths?: { path: string; success: boolean; error?: string }[];
	};
}

export async function triggerRevalidation({
	tags,
	paths,
	tenantId,
}: RevalidationRequest): Promise<RevalidationResult> {
	const results: RevalidationResult = {
		success: true,
		message: "",
		details: {},
	};

	let successCount = 0;
	let totalCount = 0;
	const errors: string[] = [];

	try {
		// Revalidate tags
		if (tags && tags.length > 0) {
			const tagResults: { tag: string; success: boolean; error?: string }[] =
				[];

			for (const tag of tags) {
				totalCount++;
				try {
					revalidateTag(tag);
					tagResults.push({ tag, success: true });
					successCount++;
				} catch (error) {
					const errorMessage =
						error instanceof Error ? error.message : "Unknown error";
					tagResults.push({ tag, success: false, error: errorMessage });
					errors.push(`Tag "${tag}": ${errorMessage}`);
				}
			}

			if (results?.details?.tags) {
				results.details.tags = tagResults;
			}
		}

		// Revalidate paths
		if (paths && paths.length > 0) {
			const pathResults: { path: string; success: boolean; error?: string }[] =
				[];

			for (const path of paths) {
				totalCount++;
				try {
					revalidatePath(path);
					pathResults.push({ path, success: true });
					successCount++;
				} catch (error) {
					const errorMessage =
						error instanceof Error ? error.message : "Unknown error";
					pathResults.push({ path, success: false, error: errorMessage });
					errors.push(`Path "${path}": ${errorMessage}`);
				}
			}

			if (results?.details?.paths) {
				results.details.paths = pathResults;
			}
		}

		// Determine overall result
		if (successCount === 0) {
			results.success = false;
			results.message = `Failed to revalidate any items. Errors: ${errors.join("; ")}`;
		} else if (successCount === totalCount) {
			results.success = true;
			const itemTypes = [];
			if (tags?.length)
				itemTypes.push(`${tags.length} tag${tags.length !== 1 ? "s" : ""}`);
			if (paths?.length)
				itemTypes.push(`${paths.length} path${paths.length !== 1 ? "s" : ""}`);
			results.message = `Successfully revalidated ${itemTypes.join(" and ")}`;
		} else {
			results.success = false; // Partial success treated as failure for UI purposes
			results.message = `Partial success: ${successCount}/${totalCount} items revalidated. Errors: ${errors.join("; ")}`;
		}

		// Log the revalidation for audit purposes
		console.log(`[REVALIDATION] Tenant: ${tenantId}`, {
			tags: tags || [],
			paths: paths || [],
			success: results.success,
			successCount,
			totalCount,
			errors,
		});

		return results;
	} catch (error) {
		const errorMessage =
			error instanceof Error ? error.message : "Unknown error occurred";

		console.error(`[REVALIDATION ERROR] Tenant: ${tenantId}`, {
			error: errorMessage,
			tags: tags || [],
			paths: paths || [],
		});

		return {
			success: false,
			message: `Revalidation failed: ${errorMessage}`,
		};
	}
}

// Helper function for common preset revalidations
export async function triggerPresetRevalidation(
	preset: string,
	tenantData: TenantData,
): Promise<RevalidationResult> {
	const { id: tenantId, domain, slug } = tenantData;

	switch (preset) {
		case "shop":
			return triggerRevalidation({
				tags: [
					"shop_global",
					`shop_global_${domain}`,
					slug !== domain ? `shop_global_${slug}` : undefined,
				].filter(Boolean) as string[],
				paths: ["/", "/products", "/categories", "/brands"],
				tenantId,
			});

		case "tenant":
			return triggerRevalidation({
				tags: [
					`tenant_${domain}`,
					slug !== domain ? `tenant_${slug}` : undefined,
				].filter(Boolean) as string[],
				tenantId,
			});

		case "products":
			return triggerRevalidation({
				tags: [
					"products",
					`products_${domain}`,
					slug !== domain ? `products_${slug}` : undefined,
					"shop_products",
					`shop_products_${domain}`,
					slug !== domain ? `shop_products_${slug}` : undefined,
				].filter(Boolean) as string[],
				paths: ["/products"],
				tenantId,
			});

		case "categories":
			return triggerRevalidation({
				tags: [
					"categories",
					`categories_${domain}`,
					slug !== domain ? `categories_${slug}` : undefined,
				].filter(Boolean) as string[],
				paths: ["/categories"],
				tenantId,
			});

		case "brands":
			return triggerRevalidation({
				tags: [
					"brands",
					`brands_${domain}`,
					slug !== domain ? `brands_${slug}` : undefined,
				].filter(Boolean) as string[],
				paths: ["/brands"],
				tenantId,
			});

		default:
			return {
				success: false,
				message: `Unknown preset: ${preset}`,
			};
	}
}
