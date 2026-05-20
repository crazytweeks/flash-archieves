/**
 * MCP (Model Context Protocol) Tools System
 *
 * This module provides a comprehensive system for creating, managing, and executing
 * MCP tools with type safety, validation, and multi-tenant support.
 *
 * Features:
 * - Type-safe tool definitions with Zod validation
 * - Modular architecture for easy tool addition
 * - Multi-tenant access control
 * - RESTful API endpoints
 * - Comprehensive error handling
 *
 * Usage:
 * 1. Create new tools in /mcp/tools/
 * 2. Register them in the registry
 * 3. Use via API endpoints or direct imports
 */

// Tool registry and execution
export {
	executeMCPTool,
	MCPToolRegistry,
	mcpRegistry,
} from "./registry";

// Validation schemas
export {
	type ListShopProductsInput,
	ListShopProductsInputSchema,
	type ListShopProductsOutput,
	ListShopProductsOutputSchema,
	type ListTenantsInput,
	ListTenantsInputSchema,
	type ListTenantsOutput,
	ListTenantsOutputSchema,
} from "./schemas";
// Individual tools
export { listShopProductsTool } from "./tools/listShopProducts";
export { listTenantsTool } from "./tools/listTenants";
// Core types and interfaces
export type {
	MCPTool,
	MCPToolContext,
	MCPToolResult,
	ProductSummary,
} from "./types";

/**
 * Quick Start Guide:
 *
 * 1. List available tools:
 *    GET /api/mcp/tools
 *
 * 2. Execute a tool:
 *    POST /api/mcp/execute
 *    {
 *      "tool": "list-shop-products",
 *      "input": { "tenantId": "tenant_123" },
 *      "context": { "userId": "user_456" }
 *    }
 *
 * 3. Add new tools:
 *    - Create tool in /mcp/tools/myNewTool.ts
 *    - Add to registry in registry.ts
 *    - Export from this index.ts
 */
