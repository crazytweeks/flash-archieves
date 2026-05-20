import type { z } from "zod";

/**
 * Base MCP Tool interface
 */
export interface MCPTool<TInput = unknown, TOutput = unknown> {
	name: string;
	description: string;
	category: string;
	inputSchema: z.ZodSchema<TInput>;
	outputSchema: z.ZodSchema<TOutput>;
	handler: (input: TInput, context: MCPToolContext) => Promise<TOutput>;
}

/**
 * MCP Tool execution context
 */
export interface MCPToolContext {
	tenantId?: string;
	tenantSlug?: string;
	tenantDomain?: string;
	userId?: string;
	userRole?: string;
}

/**
 * MCP Tool result wrapper
 */
export interface MCPToolResult<T = unknown> {
	success: boolean;
	data?: T;
	error?: string;
	timestamp: string;
}

/**
 * MCP Tool registry entry
 */
export interface MCPToolRegistryEntry {
	tool: MCPTool<unknown, unknown>;
	enabled: boolean;
	version: string;
	lastUsed?: string;
}

/**
 * MCP Tool execution request
 */
export interface MCPToolRequest {
	tool: string;
	input: unknown;
	context?: MCPToolContext;
}

/**
 * MCP Tool execution response
 */
export interface MCPToolResponse<T = unknown> {
	tool: string;
	result: MCPToolResult<T>;
}

/**
 * Product data types for shop tools
 */
export interface ProductSummary {
	id: string;
	title: string;
	slug: string;
	price: number;
	currency: string;
	stockCount: number;
	isActive: boolean;
	category?: {
		id: string;
		name: string;
		slug: string;
	};
	images?: Array<{
		id: string;
		url: string;
		alt?: string;
	}>;
	createdAt: string;
	updatedAt: string;
}

/**
 * Shop products listing filters
 */
export interface ProductListFilters {
	category?: string;
	isActive?: boolean;
	minPrice?: number;
	maxPrice?: number;
	hasStock?: boolean;
	search?: string;
}

/**
 * Pagination parameters
 */
export interface PaginationParams {
	page?: number;
	limit?: number;
	sort?: string;
	order?: "asc" | "desc";
}
