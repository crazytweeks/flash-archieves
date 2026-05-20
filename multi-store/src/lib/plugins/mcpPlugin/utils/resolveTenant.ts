/**
 * Tenant Resolution Main Entry Point
 *
 * Coordinates tenant resolution from headers or identifiers
 */

import type { BasePayload } from "payload";
import type { Tenant } from "@/payload-types";
import { extractHost } from "./extractHost";
import { queryTenantByHost, queryTenantByIdentifier } from "./queryTenant";

/**
 * Resolved tenant information
 */
export interface ResolvedTenant {
	id: string | number;
	slug?: string;
	domain?: string;
}

/**
 * Convert Tenant document to ResolvedTenant
 *
 * @param tenant - Tenant document from database
 * @returns Resolved tenant info
 */
function toResolvedTenant(tenant: Tenant): ResolvedTenant {
	return {
		id: tenant.id,
		slug: tenant.slug || undefined,
		domain: tenant.domain || undefined,
	};
}

/**
 * Resolve tenant from request headers
 *
 * @param headers - Request headers
 * @param payload - Payload instance
 * @returns Resolved tenant or null
 */
export async function resolveTenantFromHeaders(
	headers: Headers,
	payload: BasePayload,
): Promise<ResolvedTenant | null> {
	const host = extractHost(headers);

	if (!host) {
		return null;
	}

	const tenant = await queryTenantByHost(host, payload);

	if (!tenant) {
		return null;
	}

	return toResolvedTenant(tenant);
}

/**
 * Resolve tenant by explicit identifier (domain or slug)
 *
 * @param identifier - Domain or slug
 * @param payload - Payload instance
 * @returns Resolved tenant or null
 */
export async function resolveTenantByIdentifier(
	identifier: string,
	payload: BasePayload,
): Promise<ResolvedTenant | null> {
	const tenant = await queryTenantByIdentifier(identifier, payload);

	if (!tenant) {
		return null;
	}

	return toResolvedTenant(tenant);
}

/**
 * Get tenant ID from headers (convenience function)
 *
 * @param headers - Request headers
 * @param payload - Payload instance
 * @returns Tenant ID or null
 */
export async function getTenantIdFromHeaders(
	headers: Headers,
	payload: BasePayload,
): Promise<string | number | null> {
	const tenant = await resolveTenantFromHeaders(headers, payload);
	return tenant?.id || null;
}
