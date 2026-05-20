import { revalidatePath, revalidateTag } from "next/cache";
import type { CollectionAfterChangeHook } from "payload";
import { extractObject } from "@/utils/extractObject";

const getCachedShopDataCacheTags = (tenant: string) => [
	`shop_global_${tenant}`,
	`tenant_${tenant}`,
	"shop_global",
];

export const revalidateShop: CollectionAfterChangeHook = ({
	doc,
	req: { payload },
}) => {
	try {
		// Extract tenant information
		const tenant = extractObject(doc.tenant);
		const tenantKey = tenant?.domain || tenant?.slug;

		if (tenantKey) {
			// Revalidate tenant-specific shop paths
			revalidatePath(`/${tenantKey}/shop`);
			revalidatePath(`/${tenantKey}/shop/[item]`, "page");

			// Revalidate tenant-specific cache tags
			revalidateTag(`shop_global_${tenantKey}`);
			revalidateTag(`shop_products_${tenantKey}`);
			revalidateTag(`products_${tenantKey}`);
			revalidateTag(`tenant_${tenantKey}`);

			const cachedShopDataCacheTags = getCachedShopDataCacheTags(tenantKey);

			for (const tag of cachedShopDataCacheTags) {
				revalidateTag(tag);
			}

			payload.logger.info(`✅ Revalidated shop for tenant: ${tenantKey}`);
		}

		// Also revalidate root paths in case of domain routing
		revalidatePath("/shop");
		revalidatePath("/shop/[item]", "page");

		// Revalidate global shop-related tags
		revalidateTag("shop_global");
		revalidateTag("shop");
		revalidateTag("shop-pages");
		revalidateTag("shop-settings");

		payload.logger.info("✅ Revalidated shop pages globally");
	} catch (error) {
		payload.logger.error("❌ Error revalidating shop pages:");
		payload.logger.error(error);
	}

	return doc;
};
