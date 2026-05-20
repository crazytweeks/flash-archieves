import { z } from "zod";

/**
 * Base context schema for MCP tools
 */
export const MCPToolContextSchema = z.object({
	tenantId: z.string().optional(),
	tenantSlug: z.string().optional(),
	tenantDomain: z.string().optional(),
	userId: z.string().optional(),
	userRole: z.string().optional(),
});

/**
 * Pagination parameters schema
 */
export const PaginationParamsSchema = z.object({
	page: z.number().min(1).default(1),
	limit: z.number().min(1).max(100).default(20),
	sort: z.string().optional(),
	order: z.enum(["asc", "desc"]).default("desc"),
});

/**
 * Tenant filters schema
 */
export const TenantListFiltersSchema = z.object({
	isActive: z.boolean().optional(),
	search: z.string().optional(),
	domain: z.string().optional(),
});

/**
 * List tenants input schema
 */
export const ListTenantsInputSchema = z.object({
	filters: z
		.object({
			isActive: z.boolean().optional(),
			search: z.string().optional(),
			domain: z.string().optional(),
		})
		.optional(),
	pagination: z
		.object({
			sort: z.string(),
			page: z.number(),
			limit: z.number(),
			order: z.enum(["asc", "desc"]),
		})
		.optional(),
});

/**
 * Tenant summary schema for output
 */
export const TenantSummarySchema = z.object({
	id: z.string(),
	name: z.string(),
	slug: z.string(),
	domain: z.string().optional(),
	isActive: z.boolean(),
	description: z.string().optional(),
	createdAt: z.string(),
	updatedAt: z.string(),
});

/**
 * Tenants listing output schema
 */
export const ListTenantsOutputSchema = z.object({
	tenants: z.array(TenantSummarySchema),
	pagination: z.object({
		page: z.number(),
		limit: z.number(),
		total: z.number(),
		pages: z.number(),
		hasNextPage: z.boolean(),
		hasPrevPage: z.boolean(),
	}),
	filters: TenantListFiltersSchema.optional(),
});

/**
 * Product filters schema
 */
export const ProductListFiltersSchema = z.object({
	category: z.string().optional(),
	isActive: z.boolean().optional(),
	minPrice: z.number().min(0).optional(),
	maxPrice: z.number().min(0).optional(),
	hasStock: z.boolean().optional(),
	search: z.string().optional(),
});

/**
 * Shop products listing input schema
 */
export const ListShopProductsInputSchema = z.object({
	tenantId: z.string(),
	filters: z
		.object({
			search: z.string().optional(),
			category: z.string().optional(),
			isActive: z.boolean().optional(),
			minPrice: z.number().optional(),
			maxPrice: z.number().optional(),
			hasStock: z.boolean().optional(),
		})
		.optional(),
	pagination: z
		.object({
			sort: z.string().optional(),
			order: z.enum(["desc", "asc"]),
			page: z.number(),
			limit: z.number(),
		})
		.optional(),
});

/**
 * Product summary schema for output
 */
export const ProductSummarySchema = z.object({
	id: z.string(),
	title: z.string(),
	slug: z.string(),
	price: z.number(),
	currency: z.string(),
	stockCount: z.number(),
	isActive: z.boolean(),
	category: z
		.object({
			id: z.string(),
			name: z.string(),
			slug: z.string(),
		})
		.optional(),
	images: z
		.array(
			z.object({
				id: z.string(),
				url: z.string(),
				alt: z.string().optional(),
			}),
		)
		.optional(),
	createdAt: z.string(),
	updatedAt: z.string(),
});

/**
 * Shop products listing output schema
 */
export const ListShopProductsOutputSchema = z.object({
	products: z.array(ProductSummarySchema),
	pagination: z.object({
		page: z.number(),
		limit: z.number(),
		total: z.number(),
		pages: z.number(),
		hasNextPage: z.boolean(),
		hasPrevPage: z.boolean(),
	}),
	filters: ProductListFiltersSchema.optional(),
	tenant: z.object({
		id: z.string(),
		name: z.string(),
		slug: z.string(),
		domain: z.string().optional(),
	}),
});

/**
 * Generic MCP tool request schema
 */
export const MCPToolRequestSchema = z.object({
	tool: z.string().min(1, "Tool name is required"),
	input: z.unknown(),
	context: MCPToolContextSchema.optional(),
});

/**
 * Generic MCP tool result schema
 */
export const MCPToolResultSchema = z.object({
	success: z.boolean(),
	data: z.unknown().optional(),
	error: z.string().optional(),
	timestamp: z.string(),
});

/**
 * Generic MCP tool response schema
 */
export const MCPToolResponseSchema = z.object({
	tool: z.string(),
	result: MCPToolResultSchema,
});

/**
 * Type exports from schemas
 */
export type MCPToolContextInput = z.infer<typeof MCPToolContextSchema>;
export type PaginationParamsInput = z.infer<typeof PaginationParamsSchema>;
export type TenantListFiltersInput = z.infer<typeof TenantListFiltersSchema>;
export type ListTenantsInput = z.infer<typeof ListTenantsInputSchema>;
export type TenantSummaryOutput = z.infer<typeof TenantSummarySchema>;
export type ListTenantsOutput = z.infer<typeof ListTenantsOutputSchema>;
export type ProductListFiltersInput = z.infer<typeof ProductListFiltersSchema>;
export type ListShopProductsInput = z.infer<typeof ListShopProductsInputSchema>;
export type ProductSummaryOutput = z.infer<typeof ProductSummarySchema>;
export type ListShopProductsOutput = z.infer<
	typeof ListShopProductsOutputSchema
>;
export type MCPToolRequestInput = z.infer<typeof MCPToolRequestSchema>;
export type MCPToolResultOutput = z.infer<typeof MCPToolResultSchema>;
export type MCPToolResponseOutput = z.infer<typeof MCPToolResponseSchema>;
