/**
 * Tool Generator Utility
 *
 * Dynamically generates MCP tools for Payload CMS collections.
 * Each collection gets 5 CRUD operations: find, get, create, update, delete.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type {
	BasePayload,
	CollectionConfig,
	CollectionSlug,
	Where,
} from "payload";
import type {
	CollectionAIInstructions,
	CollectionToolOptions,
	GeneratedTool,
	MCPCollectionConfig,
	MCPPluginConfig,
	ToolContext,
	ToolGenerationResult,
	ToolOperation,
	ToolResponse,
} from "../types";
import { buildZodSchema } from "./schemaBuilder";

type OperationType =
	| keyof CollectionToolOptions["enabledOperations"]
	| "create"
	| "find"
	| "get"
	| "update"
	| "delete";

/**
 * Build a description for a tool
 * Combines base description with AI instructions and examples
 */
function buildToolDescription(
	baseDescription: string,
	operation: ToolOperation,
	isTenantAware: boolean,
	aiInstructions?: CollectionAIInstructions,
): string {
	let description = baseDescription;

	if (isTenantAware) {
		description += " (Tenant-aware: results filtered by current tenant)";
	}

	if (aiInstructions?.general) {
		description += `\n\nGeneral Notes: ${aiInstructions.general}`;
	}

	// Add operation-specific instructions
	const opInstruction =
		aiInstructions?.[operation as keyof CollectionAIInstructions];
	if (opInstruction && typeof opInstruction === "string") {
		description += `\n\n${operation.charAt(0).toUpperCase() + operation.slice(1)} Instructions: ${opInstruction}`;
	}

	// Add examples for this operation
	if (aiInstructions?.examples) {
		const operationExamples = aiInstructions.examples.filter(
			(ex) => ex.operation === operation,
		);
		if (operationExamples.length > 0) {
			description += `\n\nExamples:`;
			for (const ex of operationExamples) {
				description += `\n- ${ex.description}: ${JSON.stringify(ex.data)}`;
			}
		}
	}

	return description;
}

/**
 * Normalize collection config to extract all configuration options
 */
function normalizeCollectionConfig(config: MCPCollectionConfig) {
	if (typeof config === "string") {
		return {
			slug: config,
			isTenantAware: false,
			allowMultiTenant: false,
			schemas: undefined,
			aiInstructions: undefined,
			toolOptions: undefined,
		};
	}
	return {
		slug: config.slug,
		isTenantAware: config.isTenantAware || false,
		allowMultiTenant: config.allowMultiTenant || false,
		schemas: config.schemas,
		aiInstructions: config.aiInstructions,
		toolOptions: config.toolOptions ?? {},
	};
}

/**
 * Generate all tools for configured collections
 *
 * @param payload - Payload instance
 * @param config - Plugin configuration
 * @returns Tool generation result with all generated tools
 */
export const generateTools = async (
	payload: BasePayload,
	config: MCPPluginConfig,
): Promise<ToolGenerationResult> => {
	const tools: GeneratedTool[] = [];
	const errors: Array<{
		collection: string;
		operation: ToolOperation;
		error: string;
	}> = [];
	const warnings: string[] = [];

	if (config.debug) {
		console.log("[MCP Tool Generator] Starting tool generation...");
		console.log(
			`[MCP Tool Generator] Collections: ${config.collections.length} configured`,
		);
	}

	for (const mcpCollectionConfig of config.collections) {
		// Normalize collection config to extract all options
		const {
			slug: collectionSlug,
			isTenantAware,
			schemas,
			aiInstructions,
			toolOptions,
		} = normalizeCollectionConfig(mcpCollectionConfig);

		// Get Payload collection config
		const collection =
			payload.collections[collectionSlug as keyof typeof payload.collections];
		const payloadCollectionConfig = collection?.config;

		if (!payloadCollectionConfig) {
			errors.push({
				collection: collectionSlug,
				operation: "find" as ToolOperation, // Use 'find' as default operation for collection-level errors
				error: `Collection '${collectionSlug}' not found in Payload config`,
			});
			warnings.push(`Skipping collection '${collectionSlug}' - not found`);
			continue;
		}

		if (config.debug) {
			console.log(
				`[MCP Tool Generator] Generating tools for: ${collectionSlug}${isTenantAware ? " (tenant-aware)" : ""}`,
			);
			if (schemas) {
				console.log(
					`[MCP Tool Generator]   → Using custom schemas: ${Object.keys(schemas).join(", ")}`,
				);
			}
			if (aiInstructions) {
				console.log(
					`[MCP Tool Generator]   → AI instructions provided: ${aiInstructions.general ? "general" : ""}${aiInstructions.general && (aiInstructions.create || aiInstructions.update) ? ", " : ""}${aiInstructions.create ? "create" : ""}${aiInstructions.create && aiInstructions.update ? ", " : ""}${aiInstructions.update ? "update" : ""}`,
				);
			}
			if (toolOptions) {
				console.log(`[MCP Tool Generator]   → Custom tool options configured`);
			}
		}

		// Check if operation is enabled (collection-specific or global)
		const isOperationEnabled = (operation: OperationType): boolean => {
			// Collection-specific setting takes precedence
			if (
				toolOptions?.enabledOperations?.[
					operation as keyof CollectionToolOptions["enabledOperations"]
				] !== undefined
			) {
				return (
					toolOptions.enabledOperations[
						operation as keyof CollectionToolOptions["enabledOperations"]
					] ?? true
				);
			}
			// Fall back to global setting
			const globalKey =
				`enable${operation.charAt(0).toUpperCase() + operation.slice(1)}` as keyof MCPPluginConfig;
			return config[globalKey] !== false;
		};

		// Generate each CRUD tool with enhanced config
		if (isOperationEnabled("find")) {
			try {
				const tool = generateFindTool(
					collectionSlug,
					payloadCollectionConfig,
					config,
					payload,
					isTenantAware,
					schemas?.find,
					aiInstructions,
					toolOptions,
				);
				tools.push(tool);
			} catch (error) {
				errors.push({
					collection: collectionSlug,
					operation: "find",
					error: (error as Error).message,
				});
			}
		}

		if (isOperationEnabled("get")) {
			try {
				const tool = generateGetTool(
					collectionSlug,
					payloadCollectionConfig,
					config,
					payload,
					isTenantAware,
					schemas?.get,
					aiInstructions,
					toolOptions,
				);
				tools.push(tool);
			} catch (error) {
				errors.push({
					collection: collectionSlug,
					operation: "get",
					error: (error as Error).message,
				});
			}
		}

		if (isOperationEnabled("create")) {
			try {
				const tool = generateCreateTool(
					collectionSlug,
					payloadCollectionConfig,
					config,
					payload,
					isTenantAware,
					schemas?.create,
					aiInstructions,
					toolOptions,
				);
				tools.push(tool);
			} catch (error) {
				errors.push({
					collection: collectionSlug,
					operation: "create",
					error: (error as Error).message,
				});
			}
		}

		if (isOperationEnabled("update")) {
			try {
				const tool = generateUpdateTool(
					collectionSlug,
					payloadCollectionConfig,
					config,
					payload,
					isTenantAware,
					schemas?.update,
					aiInstructions,
					toolOptions,
				);
				tools.push(tool);
			} catch (error) {
				errors.push({
					collection: collectionSlug,
					operation: "update",
					error: (error as Error).message,
				});
			}
		}

		if (isOperationEnabled("delete")) {
			try {
				const tool = generateDeleteTool(
					collectionSlug,
					payloadCollectionConfig,
					config,
					payload,
					isTenantAware,
					undefined, // no custom schema for delete
					aiInstructions,
					toolOptions,
				);
				tools.push(tool);
			} catch (error) {
				errors.push({
					collection: collectionSlug,
					operation: "delete",
					error: (error as Error).message,
				});
			}
		}
	}

	// Add custom tools if provided
	if (config.customTools && config.customTools.length > 0) {
		for (const customTool of config.customTools) {
			tools.push({
				...customTool,
				collectionSlug: customTool.collection || "custom",
				operation: "custom",
				metadata: {
					generatedAt: new Date(),
					version: "1.0.0",
				},
			});
		}
	}

	if (config.debug) {
		console.log(`[MCP Tool Generator] Generated ${tools.length} tools`);
		if (errors.length > 0) {
			console.warn(`[MCP Tool Generator] Encountered ${errors.length} errors`);
		}
	}

	return {
		success: errors.length === 0,
		tools,
		errors: errors.length > 0 ? errors : undefined,
		warnings: warnings.length > 0 ? warnings : undefined,
	};
};

/**
 * Register generated tools with MCP server
 *
 * @param server - MCP server instance
 * @param tools - Array of generated tools
 * @param payload - Payload instance
 */
export const registerTools = (
	server: McpServer,
	tools: GeneratedTool[],
	payload: BasePayload,
): void => {
	for (const tool of tools) {
		server.tool(tool.name, tool.description, {}, async (args, context) => {
			// Execute tool handler with full context
			return tool.handler(args, {
				...context,
				payload,
				// @ts-expect-error TS2322 - collectionSlug may be undefined
				collectionConfig: payload.collections[tool.collectionSlug]?.config,
				server,
			} as ToolContext);
		});
	}
};

/**
 * Generate find tool for a collection
 * Allows searching/listing documents with filters
 */
function generateFindTool(
	collectionSlug: string,
	collectionConfig: CollectionConfig,
	config: MCPPluginConfig,
	payload: BasePayload,
	isTenantAware = false,
	customSchema?: import("../types").CollectionSchemas["find"],
	aiInstructions?: import("../types").CollectionAIInstructions,
	toolOptions?: import("../types").CollectionToolOptions,
): GeneratedTool {
	const toolName =
		toolOptions?.toolNames?.find ||
		`${config.toolPrefix || ""}find_${collectionSlug}`;
	const schema =
		customSchema ||
		buildZodSchema(collectionConfig, "find", toolOptions?.excludeFields);
	const baseDescription =
		toolOptions?.descriptions?.find ||
		`Find ${collectionSlug} with optional filters. Returns paginated results.`;
	const description = buildToolDescription(
		baseDescription,
		"find",
		isTenantAware,
		aiInstructions,
	);

	return {
		name: toolName,
		description,
		schema,
		collectionSlug,
		operation: "find",
		isTenantAware,
		metadata: {
			generatedAt: new Date(),
			version: "1.0.0",
		},
		handler: async (args, context): Promise<ToolResponse> => {
			// Check authentication (allow system access with isSuperAdmin)
			if (!context.authInfo?.user && !context.authInfo?.isSuperAdmin) {
				return {
					content: [
						{
							type: "text",
							text: JSON.stringify(
								{ error: "Unauthorized - authentication required" },
								null,
								2,
							),
						},
					],
					isError: true,
				};
			}

			try {
				// Build where clause with tenant filtering if needed
				let whereClause: Where = (args.where as Where) || {};

				// Apply tenant filtering for tenant-aware collections
				if (isTenantAware && context.tenantContext) {
					// Merge tenant filter with existing where clause
					whereClause = {
						and: [
							{ tenant: { equals: context.tenantContext.tenantId } },
							whereClause,
						],
					};
				}

				const maxLimit =
					toolOptions?.maxFindLimit || config.maxFindLimit || 100;
				const result = await payload.find({
					collection: collectionSlug as CollectionSlug,
					where: whereClause,
					limit: Math.min((args.limit as number) || 10, maxLimit),
					page: (args.page as number) || 1,
					sort: args.sort as string,
					depth: (args.depth as number) || 0,
					user: context.authInfo.user,
					overrideAccess: context.authInfo.isSuperAdmin || false,
				});

				return {
					content: [
						{
							type: "text",
							text: JSON.stringify(
								{
									success: true,
									total: result.totalDocs,
									page: result.page,
									pages: result.totalPages,
									limit: result.limit,
									docs: result.docs,
								},
								null,
								2,
							),
						},
					],
				};
			} catch (error) {
				return {
					content: [
						{
							type: "text",
							text: JSON.stringify(
								{
									error: `Failed to find ${collectionSlug}`,
									message: (error as Error).message,
								},
								null,
								2,
							),
						},
					],
					isError: true,
				};
			}
		},
	};
}

/**
 * Generate get tool for a collection
 * Retrieves a single document by ID
 */
function generateGetTool(
	collectionSlug: string,
	collectionConfig: CollectionConfig,
	config: MCPPluginConfig,
	payload: BasePayload,
	isTenantAware = false,
	customSchema?: import("../types").CollectionSchemas["get"],
	aiInstructions?: CollectionAIInstructions,
	toolOptions?: CollectionToolOptions,
): GeneratedTool {
	const toolName =
		toolOptions?.toolNames?.get ||
		`${config.toolPrefix || ""}get_${collectionSlug}`;
	const schema =
		customSchema ||
		buildZodSchema(collectionConfig, "get", toolOptions?.excludeFields);
	const baseDescription =
		toolOptions?.descriptions?.get ||
		`Get a single ${collectionSlug} document by ID`;
	const description = buildToolDescription(
		baseDescription,
		"get",
		isTenantAware,
		aiInstructions,
	);

	return {
		name: toolName,
		description,
		schema,
		collectionSlug,
		operation: "get",
		isTenantAware,
		metadata: {
			generatedAt: new Date(),
			version: "1.0.0",
		},
		handler: async (args, context): Promise<ToolResponse> => {
			if (!context.authInfo?.user && !context.authInfo?.isSuperAdmin) {
				return {
					content: [
						{
							type: "text",
							text: JSON.stringify(
								{ error: "Unauthorized - authentication required" },
								null,
								2,
							),
						},
					],
					isError: true,
				};
			}

			try {
				const doc = await payload.findByID({
					collection: collectionSlug as CollectionSlug,
					id: args.id as string,
					depth: (args.depth as number) || 0,
					user: context.authInfo.user,
					overrideAccess: context.authInfo.isSuperAdmin || false,
				});

				return {
					content: [
						{
							type: "text",
							text: JSON.stringify(
								{
									success: true,
									doc,
								},
								null,
								2,
							),
						},
					],
				};
			} catch (error) {
				return {
					content: [
						{
							type: "text",
							text: JSON.stringify(
								{
									error: `Failed to get ${collectionSlug}`,
									message: (error as Error).message,
								},
								null,
								2,
							),
						},
					],
					isError: true,
				};
			}
		},
	};
}

/**
 * Generate create tool for a collection
 * Creates a new document
 */
function generateCreateTool(
	collectionSlug: string,
	collectionConfig: CollectionConfig,
	config: MCPPluginConfig,
	payload: BasePayload,
	isTenantAware = false,
	customSchema?: import("../types").CollectionSchemas["create"],
	aiInstructions?: CollectionAIInstructions,
	toolOptions?: CollectionToolOptions,
): GeneratedTool {
	const toolName =
		toolOptions?.toolNames?.create ||
		`${config.toolPrefix || ""}create_${collectionSlug}`;
	const schema =
		customSchema ||
		buildZodSchema(collectionConfig, "create", toolOptions?.excludeFields);
	const baseDescription =
		toolOptions?.descriptions?.create ||
		`Create a new ${collectionSlug} document`;
	const description = buildToolDescription(
		baseDescription,
		"create",
		isTenantAware,
		aiInstructions,
	);

	return {
		name: toolName,
		description,
		schema,
		collectionSlug,
		operation: "create",
		isTenantAware,
		metadata: {
			generatedAt: new Date(),
			version: "1.0.0",
		},
		handler: async (args, context): Promise<ToolResponse> => {
			if (!context.authInfo?.user && !context.authInfo?.isSuperAdmin) {
				return {
					content: [
						{
							type: "text",
							text: JSON.stringify(
								{ error: "Unauthorized - authentication required" },
								null,
								2,
							),
						},
					],
					isError: true,
				};
			}

			try {
				// Prepare data with tenant injection if needed
				const data = args as Record<string, unknown>;

				// Auto-inject tenant for tenant-aware collections
				if (isTenantAware && context.tenantContext) {
					data.tenant = context.tenantContext.tenantId;
					console.log(
						`🟢 [TENANT INJECT] Auto-injected tenant: ${context.tenantContext.tenantId} for collection: ${collectionSlug}`,
					);
				} else if (isTenantAware && !context.tenantContext) {
					console.error(
						`🔴 [TENANT MISSING] Collection ${collectionSlug} is tenant-aware but tenantContext is undefined!`,
					);
				}

				const doc = await payload.create({
					collection: collectionSlug as CollectionSlug,
					data,
					user: context.authInfo.user,
					overrideAccess: context.authInfo.isSuperAdmin || false,
				});

				return {
					content: [
						{
							type: "text",
							text: JSON.stringify(
								{
									success: true,
									message: `Created ${collectionSlug} successfully`,
									doc,
								},
								null,
								2,
							),
						},
					],
				};
			} catch (error) {
				return {
					content: [
						{
							type: "text",
							text: JSON.stringify(
								{
									error: `Failed to create ${collectionSlug}`,
									message: (error as Error).message,
								},
								null,
								2,
							),
						},
					],
					isError: true,
				};
			}
		},
	};
}

/**
 * Generate update tool for a collection
 * Updates an existing document (partial update supported)
 */
function generateUpdateTool(
	collectionSlug: string,
	collectionConfig: CollectionConfig,
	config: MCPPluginConfig,
	payload: BasePayload,
	isTenantAware = false,
	customSchema?: import("../types").CollectionSchemas["update"],
	aiInstructions?: CollectionAIInstructions,
	toolOptions?: CollectionToolOptions,
): GeneratedTool {
	const toolName =
		toolOptions?.toolNames?.update ||
		`${config.toolPrefix || ""}update_${collectionSlug}`;
	const schema =
		customSchema ||
		buildZodSchema(collectionConfig, "update", toolOptions?.excludeFields);
	const baseDescription =
		toolOptions?.descriptions?.update ||
		`Update an existing ${collectionSlug} document`;
	const description = buildToolDescription(
		baseDescription,
		"update",
		isTenantAware,
		aiInstructions,
	);

	return {
		name: toolName,
		description,
		schema,
		collectionSlug,
		operation: "update",
		isTenantAware,
		metadata: {
			generatedAt: new Date(),
			version: "1.0.0",
		},
		handler: async (args, context): Promise<ToolResponse> => {
			if (!context.authInfo?.user && !context.authInfo?.isSuperAdmin) {
				return {
					content: [
						{
							type: "text",
							text: JSON.stringify(
								{ error: "Unauthorized - authentication required" },
								null,
								2,
							),
						},
					],
					isError: true,
				};
			}

			const { id, ...data } = args;

			try {
				const doc = await payload.update({
					collection: collectionSlug as CollectionSlug,
					id: id as string,
					data: data as Record<string, unknown>,
					user: context.authInfo.user,
					overrideAccess: context.authInfo.isSuperAdmin || false,
				});

				return {
					content: [
						{
							type: "text",
							text: JSON.stringify(
								{
									success: true,
									message: `Updated ${collectionSlug} successfully`,
									doc,
								},
								null,
								2,
							),
						},
					],
				};
			} catch (error) {
				return {
					content: [
						{
							type: "text",
							text: JSON.stringify(
								{
									error: `Failed to update ${collectionSlug}`,
									message: (error as Error).message,
								},
								null,
								2,
							),
						},
					],
					isError: true,
				};
			}
		},
	};
}

/**
 * Generate delete tool for a collection
 * Deletes a document by ID
 */
function generateDeleteTool(
	collectionSlug: string,
	collectionConfig: CollectionConfig,
	config: MCPPluginConfig,
	payload: BasePayload,
	isTenantAware = false,
	_customSchema?: undefined, // Delete doesn't use custom schema
	aiInstructions?: CollectionAIInstructions,
	toolOptions?: CollectionToolOptions,
): GeneratedTool {
	const toolName =
		toolOptions?.toolNames?.delete ||
		`${config.toolPrefix || ""}delete_${collectionSlug}`;
	const schema = buildZodSchema(
		collectionConfig,
		"delete",
		toolOptions?.excludeFields,
	);
	const baseDescription =
		toolOptions?.descriptions?.delete ||
		`Delete a ${collectionSlug} document by ID`;
	const description = buildToolDescription(
		baseDescription,
		"delete",
		isTenantAware,
		aiInstructions,
	);

	return {
		name: toolName,
		description,
		schema,
		collectionSlug,
		operation: "delete",
		isTenantAware,
		metadata: {
			generatedAt: new Date(),
			version: "1.0.0",
		},
		handler: async (args, context): Promise<ToolResponse> => {
			if (!context.authInfo?.user && !context.authInfo?.isSuperAdmin) {
				return {
					content: [
						{
							type: "text",
							text: JSON.stringify(
								{ error: "Unauthorized - authentication required" },
								null,
								2,
							),
						},
					],
					isError: true,
				};
			}

			try {
				await payload.delete({
					collection: collectionSlug as CollectionSlug,
					id: args.id as string,
					user: context.authInfo.user,
					overrideAccess: context.authInfo.isSuperAdmin || false,
				});

				return {
					content: [
						{
							type: "text",
							text: JSON.stringify(
								{
									success: true,
									message: `Deleted ${collectionSlug} with ID: ${args.id}`,
								},
								null,
								2,
							),
						},
					],
				};
			} catch (error) {
				return {
					content: [
						{
							type: "text",
							text: JSON.stringify(
								{
									error: `Failed to delete ${collectionSlug}`,
									message: (error as Error).message,
								},
								null,
								2,
							),
						},
					],
					isError: true,
				};
			}
		},
	};
}
