import configPromise from "@payload-config";
import { unstable_cache } from "next/cache";
import type { CollectionSlug, DataFromCollectionSlug } from "payload";
import { getPayload } from "payload";
import type { Config, Tenant } from "@/payload-types";

type Global = keyof Config["globals"];

async function getGlobal<T extends Global>(slug: T, depth = 0) {
	const payload = await getPayload({ config: configPromise });

	const global = await payload.findGlobal({
		slug,
		depth,
	});

	return global;
}

// Type helper to get the document type for a specific collection
type GetDocumentType<T extends CollectionSlug> = DataFromCollectionSlug<T>;

// Return type for getTenantGlobal - returns a single document or null
type TenantGlobalResult<
	TCollection extends CollectionSlug,
	TReturn = GetDocumentType<TCollection>,
> = Promise<TReturn | null>;

/**
 * Fetches the first tenant-specific document from a collection with strict typing.
 * @param slug - The collection slug
 * @param tenant - The tenant object or tenant ID
 * @param depth - The depth of population for related documents (default: 0)
 * @returns Promise<DocumentType | null> - Properly typed single document or null if not found
 *
 * @example
 * // Basic usage with automatic type inference
 * const page = await getTenantGlobal("pages", tenant);
 * // page will be typed as Page | null
 *
 * // With custom return type
 * const page = await getTenantGlobal<"pages", CustomPageType>("pages", tenant);
 * // page will be typed as CustomPageType | null
 */
export async function getTenantGlobal<
	TCollection extends CollectionSlug = CollectionSlug,
	TReturn = GetDocumentType<TCollection>,
>(
	slug: TCollection,
	tenant: Tenant | number | string,
	depth = 0,
): TenantGlobalResult<TCollection, TReturn> {
	const payload = await getPayload({ config: configPromise });

	const global = await payload.find({
		collection: slug,
		depth,
		where: {
			tenant: {
				equals: tenant,
			},
		},
		limit: 1,
	});

	const doc = global.docs[0];
	return (doc as TReturn) || null;
}

/**
 * Returns a unstable_cache function mapped with the cache tag for the slug
 */
export const getCachedGlobal = <T extends Global>(slug: T, depth = 0) =>
	unstable_cache(async () => getGlobal(slug, depth), [slug], {
		tags: [`global_${slug}`],
	});

/**
 * Returns a cached version of getTenantGlobal with strict type inference.
 * @param slug - The collection slug
 * @param tenant - The tenant object or tenant ID
 * @param depth - The depth of population for related documents (default: 0)
 * @returns Cached function that returns a properly typed single document or null
 *
 * @example
 * // Basic usage with automatic type inference
 * const getCachedPage = getCachedTenantGlobal("pages", tenant);
 * const page = await getCachedPage();
 * // page will be typed as Page | null
 *
 * // With custom return type
 * const getCachedPage = getCachedTenantGlobal<"pages", CustomPageType>("pages", tenant);
 * const page = await getCachedPage();
 * // page will be typed as CustomPageType | null
 */
export const getCachedTenantGlobal = <
	TCollection extends CollectionSlug = CollectionSlug,
	TReturn = GetDocumentType<TCollection>,
>(
	slug: TCollection,
	tenant: Tenant | string | number,
	depth = 0,
) => {
	const tenantKey =
		typeof tenant === "number"
			? tenant
			: typeof tenant === "string"
				? tenant
				: typeof tenant === "object"
					? tenant.id || tenant.slug || tenant.domain
					: null;

	const tags = [`tenant_global_${slug}_${tenantKey}`];

	const keyParts: string[] = [slug];

	if (tenantKey) {
		const key =
			typeof tenantKey === "number" ? tenantKey.toString() : tenantKey;
		keyParts.push(key);
	}

	return unstable_cache(
		async () => getTenantGlobal<TCollection, TReturn>(slug, tenant, depth),
		keyParts,
		{
			tags: tags,
		},
	);
};

// ---------------- Tenant Settings (appearance, header/footer minimal, maintenance) ---------------
export interface MinimalTenantSettings {
	id: number | string;
	slug?: string | null;
	domain?: string | null;
	appearance?: Tenant["appearance"];
	header?: Tenant["header"];
	footer?: Tenant["footer"];
	maintenance?: Tenant["maintenance"]; // could be used server-side if needed
}

async function fetchTenantSettings(identifier: {
	domain?: string;
	slug?: string;
}) {
	const payload = await getPayload({ config: configPromise });
	type Clause = { domain?: { equals: string } } | { slug?: { equals: string } };
	const filters: Clause[] = [];
	if (identifier.domain) {
		filters.push({ domain: { equals: identifier.domain } });
	}
	if (identifier.slug) {
		filters.push({ slug: { equals: identifier.slug } });
	}
	if (!filters.length) return null;
	let whereClause: unknown;
	if (filters.length === 1) {
		whereClause = { and: [{ isActive: { equals: true } }, filters[0]] };
	} else {
		whereClause = { and: [{ isActive: { equals: true } }, { or: filters }] };
	}
	const { docs } = await payload.find({
		collection: "tenants",
		// @ts-expect-error dynamic where shape acceptable at runtime
		where: whereClause,
		limit: 1,
		depth: 0,
	});
	const doc = docs[0] as Tenant | undefined;
	if (!doc) return null;
	const settings: MinimalTenantSettings = {
		id: doc.id,
		slug: doc.slug,
		domain: doc.domain,
		appearance: doc.appearance,
		header: doc.header,
		footer: doc.footer,
		maintenance: doc.maintenance,
	};
	return settings;
}

export function getTenantSettingsCacheTag(identifier: {
	domain?: string;
	slug?: string;
}) {
	return `tenant_settings_${identifier.domain || identifier.slug}`;
}

export const getCachedTenantSettings = (identifier: {
	domain?: string;
	slug?: string;
}) => {
	const key = [
		"tenant_settings",
		identifier.domain || "",
		identifier.slug || "",
	].filter(Boolean);
	const tag = getTenantSettingsCacheTag(identifier);
	if (process.env.NODE_ENV !== "production" && process.env.DEBUG_TENANT) {
		if (!tag.startsWith("tenant_settings_")) {
			console.warn("[tenant] unexpected cache tag format", { tag, identifier });
		}
	}
	return unstable_cache(() => fetchTenantSettings(identifier), key, {
		tags: [tag],
	});
};
