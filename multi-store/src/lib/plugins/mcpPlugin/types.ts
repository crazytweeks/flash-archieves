/**
 * MCP Plugin Type Definitions
 *
 * This file contains all TypeScript interfaces and types for the MCP plugin system.
 * The plugin automatically generates MCP tools for specified Payload CMS collections.
 */

import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type {
	BasePayload,
	CollectionConfig,
	CollectionSlug,
	Field,
	SanitizedPermissions,
	TypedUser,
} from "payload";
import type { ZodTypeAny } from "zod";

/**
 * Custom schema definitions for specific operations
 */
export interface CollectionSchemas {
	/**
	 * Zod schema for create operation arguments
	 * Overrides auto-generated schema
	 */
	create?: ZodTypeAny;
	/**
	 * Zod schema for update operation arguments
	 * Overrides auto-generated schema
	 */
	update?: ZodTypeAny;
	/**
	 * Zod schema for find operation query arguments
	 * Extends auto-generated where clause schema
	 */
	find?: ZodTypeAny;
	/**
	 * Zod schema for get operation arguments
	 * Default: { id: z.string() }
	 */
	get?: ZodTypeAny;
}

/**
 * AI-specific instructions for a collection
 */
export interface CollectionAIInstructions {
	/**
	 * General instructions for all operations on this collection
	 */
	general?: string;
	/**
	 * Instructions specific to create operations
	 * Example: "Always set status to 'draft' for new products"
	 */
	create?: string;
	/**
	 * Instructions specific to update operations
	 */
	update?: string;
	/**
	 * Instructions specific to find operations
	 */
	find?: string;
	/**
	 * Instructions specific to get operations
	 */
	get?: string;
	/**
	 * Instructions specific to delete operations
	 */
	delete?: string;
	/**
	 * Examples of valid data for this collection
	 * Helps AI understand expected formats
	 */
	examples?: Array<{
		operation: ToolOperation;
		description: string;
		data: Record<string, unknown>;
	}>;
}

/**
 * Collection-specific tool options
 */
export interface CollectionToolOptions {
	/**
	 * Custom tool name overrides
	 * Example: { find: "search_products", create: "add_product" }
	 */
	toolNames?: {
		find?: string;
		get?: string;
		create?: string;
		update?: string;
		delete?: string;
	};
	/**
	 * Custom descriptions for each operation
	 */
	descriptions?: {
		find?: string;
		get?: string;
		create?: string;
		update?: string;
		delete?: string;
	};
	/**
	 * Fields to exclude from this collection's tools
	 */
	excludeFields?: string[];
	/**
	 * Fields to make required (overrides Payload config)
	 */
	requiredFields?: string[];
	/**
	 * Fields to make optional (overrides Payload config)
	 */
	optionalFields?: string[];
	/**
	 * Maximum items for find operations (overrides global)
	 */
	maxFindLimit?: number;
	/**
	 * Enable/disable specific operations for this collection
	 */
	enabledOperations?: {
		find?: boolean;
		get?: boolean;
		create?: boolean;
		update?: boolean;
		delete?: boolean;
	};
}

/**
 * Collection configuration for MCP tools
 * Can be either a string (collection slug) or an object with additional options
 */
export type MCPCollectionConfig =
	| string
	| {
			slug: CollectionSlug;
			/**
			 * Whether this collection is tenant-aware and requires tenant filtering
			 * When true, tenant will be auto-injected based on request host/headers
			 * Default: false
			 */
			isTenantAware?: boolean;
			/**
			 * Whether to allow multi-tenant access (super admin only)
			 * When false, operations are restricted to the current tenant
			 * Default: false
			 */
			allowMultiTenant?: boolean;
			/**
			 * Custom Zod schemas for operations
			 * Overrides auto-generated schemas
			 */
			schemas?: CollectionSchemas;
			/**
			 * AI instructions and notes for this collection
			 * Helps AI understand how to use the collection properly
			 */
			aiInstructions?: CollectionAIInstructions;
			/**
			 * Additional tool configuration options
			 */
			toolOptions?: CollectionToolOptions;
	  };

/**
 * Main plugin configuration interface
 */
export interface MCPPluginConfig {
	/**
	 * Array of collection slugs or collection configurations to generate tools for
	 * Example: ['products', 'orders', { slug: 'pages', isTenantAware: true }]
	 */
	collections: MCPCollectionConfig[];

	/**
	 * Enable/disable specific tool types
	 * Default: all enabled (true)
	 */
	enableFind?: boolean;
	enableGet?: boolean;
	enableCreate?: boolean;
	enableUpdate?: boolean;
	enableDelete?: boolean;

	/**
	 * Optional prefix for generated tool names
	 * Example: 'cms_' => 'cms_find_products'
	 * Default: '' (no prefix)
	 */
	toolPrefix?: string;

	/**
	 * Auto-filter results by tenant if multi-tenant plugin is active
	 * Default: true
	 */
	enableTenantFiltering?: boolean;

	/**
	 * Schema generation strategy
	 * - 'auto': Generate Zod schemas from Payload field definitions (recommended)
	 * - 'manual': Use provided custom schemas
	 * Default: 'auto'
	 */
	schemaGeneration?: "auto" | "manual";

	/**
	 * Additional custom tools to register
	 * Use this to add non-CRUD tools or collection-specific operations
	 */
	customTools?: CustomTool[];

	/**
	 * Enable verbose logging during tool generation and execution
	 * Default: false
	 */
	debug?: boolean;

	/**
	 * Maximum items to return in find operations
	 * Default: 100
	 */
	maxFindLimit?: number;

	/**
	 * Fields to exclude from schema generation
	 * Useful for sensitive or complex fields
	 */
	excludeFields?: {
		[collectionSlug: string]: string[];
	};
}

/**
 * Custom tool definition for advanced use cases
 */
export interface CustomTool {
	name: string;
	description: string;
	schema: Record<string, ZodTypeAny>;
	handler: ToolHandler;
	collection?: string; // Associate with specific collection
}

/**
 * Generated tool metadata
 */
export interface GeneratedTool {
	name: string;
	description: string;
	schema: Record<string, ZodTypeAny> | ZodTypeAny;
	handler: ToolHandler;
	collectionSlug: string;
	operation: ToolOperation;
	/**
	 * Whether this tool is tenant-aware and requires tenant context
	 */
	isTenantAware?: boolean;
	metadata: {
		generatedAt: Date;
		version: string;
	};
}

/**
 * Tool operation types
 */
export type ToolOperation =
	| "find"
	| "get"
	| "create"
	| "update"
	| "delete"
	| "custom";

/**
 * Tool handler function signature
 */
export type ToolHandler = (
	args: Record<string, unknown>,
	context: ToolContext,
) => Promise<ToolResponse>;

/**
 * Context passed to tool handlers
 */
export interface ToolContext {
	authInfo: ExtendedAuthInfo;
	payload: BasePayload;
	server: McpServer;
	collectionConfig?: CollectionConfig;
	/**
	 * Tenant information resolved from request headers
	 */
	tenantContext?: {
		tenantId: string | number;
		tenantSlug?: string;
		tenantDomain?: string;
		isTenantAware: boolean;
	};
}

/**
 * Extended auth info with Payload user and permissions
 */
export interface ExtendedAuthInfo extends AuthInfo {
	user?: TypedUser; // Payload user object
	permissions?: SanitizedPermissions; // Payload permissions
	isSuperAdmin?: boolean; // Flag for system-level access with PAYLOAD_AI_SECRET
}

/**
 * MCP tool response format - matches MCP SDK expected structure
 */
export interface ToolResponse {
	[x: string]: unknown; // Index signature required by MCP SDK
	content: Array<
		| {
				type: "text";
				text: string;
		  }
		| {
				type: "image";
				data: string;
				mimeType: string;
		  }
		| {
				type: "resource";
				resource: {
					uri: string;
					text: string;
					mimeType?: string;
				};
		  }
	>;
	isError?: boolean;
}

/**
 * Schema builder options
 */
export interface SchemaBuilderOptions {
	includeRelationships?: boolean;
	includeArrays?: boolean;
	includeGroups?: boolean;
	includeBlocks?: boolean;
	maxDepth?: number; // Max nesting depth for recursive fields
}

/**
 * Field to Zod mapping configuration
 */
export interface FieldZodMapping {
	field: Field;
	zodType: ZodTypeAny;
	isRequired: boolean;
	isArray: boolean;
	description?: string;
	constraints?: {
		min?: number;
		max?: number;
		regex?: RegExp;
		enum?: string[] | number[];
	};
}

/**
 * Tool generation result
 */
export interface ToolGenerationResult {
	success: boolean;
	tools: GeneratedTool[];
	errors?: Array<{
		collection: string;
		operation: ToolOperation;
		error: string;
	}>;
	warnings?: string[];
}

/**
 * Plugin runtime state stored in config.custom
 */
export interface MCPPluginState {
	config: MCPPluginConfig;
	tools: GeneratedTool[];
	collectionConfigs: Map<string, CollectionConfig>;
	initialized: boolean;
	initializationErrors: string[];
}

/**
 * Zod schema generation context
 */
export interface SchemaGenerationContext {
	collectionSlug: string;
	operation: ToolOperation;
	fields: Field[];
	depth: number;
	parentField?: Field;
	options: SchemaBuilderOptions;
}

/**
 * Tool name generator options
 */
export interface ToolNameOptions {
	prefix?: string;
	operation: ToolOperation;
	collectionSlug: string;
	suffix?: string;
}

/**
 * Access control result
 */
export interface AccessCheckResult {
	hasAccess: boolean;
	reason?: string;
	requiredPermissions?: string[];
}

/**
 * Tool execution metrics
 */
export interface ToolExecutionMetrics {
	toolName: string;
	startTime: Date;
	endTime?: Date;
	duration?: number;
	success: boolean;
	error?: string;
	userId?: string;
	collectionSlug?: string;
}
