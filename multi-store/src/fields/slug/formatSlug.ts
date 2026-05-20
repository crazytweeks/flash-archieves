import type { FieldHook } from "payload";
import type { Tenant } from "@/payload-types";
import { extractObject } from "@/utils/extractObject";

export const formatSlug = (val: string, _tenantSlug?: string): string => {
	const formattedVal = val
		.replace(/ /g, "-")
		.replace(/[^\w-]+/g, "")
		.toLowerCase();

	// if (tenantSlug) {
	// 	return `${tenantSlug}-${formattedVal}`;
	// }

	return formattedVal;
};

export const formatSlugHook =
	(fallback: string): FieldHook =>
	({ data, operation, value, req }) => {
		const payload = req.payload;

		// const tenantId =
		// 	typeof data?.tenant === "object"
		// 		? extractObject<Tenant>(data.tenant)?.id
		// 		: typeof data?.tenant === "string"
		// 			? data.tenant
		// 			: typeof data?.tenant === "number"
		// 				? data.tenant
		// 				: undefined;
		// const tenant = await payload
		// 	.find({
		// 		collection: "tenants",
		// 		where: { id: { equals: tenantId } },
		// 		limit: 1,
		// 	})
		// 	.then((r) => r.docs?.[0]);

		if (typeof value === "string") {
			return formatSlug(
				value,
				// tenant?.slug
			);
		}

		if (operation === "create" || !data?.slug) {
			const fallbackData = data?.[fallback] || data?.[fallback];

			if (fallbackData && typeof fallbackData === "string") {
				return formatSlug(
					fallbackData,
					// tenant?.slug
				);
			}
		}

		return value;
	};
