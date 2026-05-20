import { listShopProductsTool } from "./tools/listShopProducts";
import { listTenantsTool } from "./tools/listTenants";
import type { MCPTool } from "./types";

/**
 * Registry of all available MCP tools
 */
export class MCPToolRegistry {
	private tools: Map<string, MCPTool<unknown, unknown>> = new Map();

	constructor() {
		this.registerDefaultTools();
	}

	/**
	 * Register default tools
	 */
	private registerDefaultTools() {
		this.register(listTenantsTool);
		this.register(listShopProductsTool);
	}

	/**
	 * Register a new tool
	 */
	register<TInput, TOutput>(tool: MCPTool<TInput, TOutput>): void {
		this.tools.set(tool.name, tool as MCPTool<unknown, unknown>);
	}

	/**
	 * Get a tool by name
	 */
	get<TInput, TOutput>(name: string): MCPTool<TInput, TOutput> | undefined {
		return this.tools.get(name) as MCPTool<TInput, TOutput> | undefined;
	}

	/**
	 * List all available tools
	 */
	list(): MCPTool<unknown, unknown>[] {
		return Array.from(this.tools.values());
	}

	/**
	 * Get tools by category
	 */
	getByCategory(category: string): MCPTool<unknown, unknown>[] {
		return this.list().filter((tool) => tool.category === category);
	}

	/**
	 * Check if a tool exists
	 */
	has(name: string): boolean {
		return this.tools.has(name);
	}

	/**
	 * Remove a tool from the registry
	 */
	unregister(name: string): boolean {
		return this.tools.delete(name);
	}

	/**
	 * Get tool metadata (without handler function)
	 */
	getMetadata(): Array<{
		name: string;
		description: string;
		category: string;
		inputSchema: unknown;
		outputSchema: unknown;
	}> {
		return this.list().map((tool) => ({
			name: tool.name,
			description: tool.description,
			category: tool.category,
			inputSchema: tool.inputSchema,
			outputSchema: tool.outputSchema,
		}));
	}
}

// Singleton instance
export const mcpRegistry = new MCPToolRegistry();

/**
 * Execute a tool with validation
 */
export async function executeMCPTool<TInput, TOutput>(
	toolName: string,
	input: unknown,
	context: { userId?: string; tenantId?: string } = {},
): Promise<TOutput> {
	const tool = mcpRegistry.get<TInput, TOutput>(toolName);

	if (!tool) {
		throw new Error(`Tool not found: ${toolName}`);
	}

	// Validate input
	const validatedInput = tool.inputSchema.parse(input) as TInput;

	// Execute tool
	const result = await tool.handler(validatedInput, context);

	// Validate output
	return tool.outputSchema.parse(result) as TOutput;
}
