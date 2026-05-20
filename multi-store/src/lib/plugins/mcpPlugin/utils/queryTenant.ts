/**
 * Tenant Query Utility
 *
 * Queries the tenants collection by domain or slug
 */

import type { BasePayload } from "payload";
import type { Tenant } from "@/payload-types";

/**
 * Query tenant by host
 *
 * Tries to match by:
 * 1. Exact domain match
 * 2. Domain without www
 * 3. Slug derived from host
 *
 * @param host - Clean host string (without port, www)
 * @param payload - Payload instance
 * @returns Tenant document or null
 */
export async function queryTenantByHost(
	host: string,
	payload: BasePayload,
): Promise<Tenant | null> {
	try {
		const result = await payload.find({
			collection: "tenants",
			where: {
				or: [
					{
						domain: {
							equals: host,
						},
					},
					{
						domain: {
							equals: host.replace("www.", ""),
						},
					},
					{
						slug: {
							equals: host.replace(".com", ""),
						},
					},
				],
			},
			limit: 1,
			depth: 0,
		});

		const tenant = result.docs[0] as Tenant | undefined;

		if (!tenant) {
			console.warn(`[MCP Tenant Resolver] No tenant found for host: ${host}`);
			return null;
		}

		return tenant;
	} catch (error) {
		console.error("[MCP Tenant Resolver] Error querying tenant:", error);
		return null;
	}
}

/**
 * Query tenant by explicit identifier (domain or slug)
 *
 * @param identifier - Domain or slug
 * @param payload - Payload instance
 * @returns Tenant document or null
 */
export async function queryTenantByIdentifier(
	identifier: string,
	payload: BasePayload,
): Promise<Tenant | null> {
	try {
		const result = await payload.find({
			collection: "tenants",
			where: {
				or: [
					{
						domain: {
							equals: identifier,
						},
					},
					{
						slug: {
							equals: identifier,
						},
					},
				],
			},
			limit: 1,
			depth: 0,
		});

		const tenant = result.docs[0] as Tenant | undefined;

		return tenant || null;
	} catch (error) {
		console.error(
			"[MCP Tenant Resolver] Error querying tenant by identifier:",
			error,
		);
		return null;
	}
}
