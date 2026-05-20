import type { Where } from "payload";
import { getPayload } from "payload";
import type { z } from "zod";
import configPromise from "@/payload.config";
import {
	type ListTenantsInput,
	ListTenantsInputSchema,
	type ListTenantsOutput,
	ListTenantsOutputSchema,
} from "../schemas";
import type { MCPTool } from "../types";

/**
 * List all tenants with filtering and pagination
 */
export const listTenantsTool: MCPTool<
	z.infer<typeof ListTenantsInputSchema>,
	z.infer<typeof ListTenantsOutputSchema>
> = {
	name: "list-tenants",
	description:
		"List all available tenants with filtering and pagination support",
	category: "tenant",
	inputSchema: ListTenantsInputSchema,
	outputSchema: ListTenantsOutputSchema,
	handler: async (input) => {
		const { filters, pagination } = input;

		// Simple read access - no user validation required
		const payload = await getPayload({ config: configPromise });

		// Build query conditions with proper typing
		const whereClause: Where = {};

		// Apply filters
		if (filters) {
			if (filters.isActive !== undefined) {
				whereClause.isActive = { equals: filters.isActive };
			}

			if (filters.search) {
				whereClause.or = [
					{ name: { contains: filters.search } },
					{ slug: { contains: filters.search } },
					{ domain: { contains: filters.search } },
				];
			}

			if (filters.domain) {
				whereClause.domain = { contains: filters.domain };
			}
		}

		// Set pagination defaults
		const page = pagination?.page ?? 1;
		const limit = pagination?.limit ?? 20;
		const sort = pagination?.sort ?? "updatedAt";
		const order = pagination?.order ?? "desc";

		// Fetch tenants
		const result = await payload.find({
			collection: "tenants",
			where: whereClause,
			page,
			limit,
			sort: `${order === "desc" ? "-" : ""}${sort}`,
			depth: 1,
		});

		// Transform tenants to summary format
		const tenants = result.docs.map((tenant) => ({
			id: tenant.id,
			name: tenant.name as string,
			slug: tenant.slug as string,
			domain: (tenant.domain as string) || undefined,
			isActive: (tenant.isActive as boolean) ?? true,
			description: undefined, // Tenant doesn't have description field
			createdAt: tenant.createdAt,
			updatedAt: tenant.updatedAt,
		}));

		return {
			tenants,
			pagination: {
				page,
				limit,
				total: result.totalDocs,
				pages: result.totalPages,
				hasNextPage: result.hasNextPage,
				hasPrevPage: result.hasPrevPage,
			},
			filters,
		};
	},
};
