import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import {
	createMcpHandler,
	experimental_withMcpAuth,
} from "@vercel/mcp-adapter";
import { headers } from "next/headers";
import {
	type CollectionSlug,
	getPayload,
	type SanitizedPermissions,
	type TypedUser,
} from "payload";
import {
	type ExtendedAuthInfo,
	type GeneratedTool,
	generateTools,
	getMCPPluginState,
	isMCPPluginEnabled,
} from "@/lib/plugins/mcpPlugin/index";
import { resolveTenantFromHeaders } from "@/lib/plugins/mcpPlugin/utils/resolveTenant";
import payloadConfig from "@/payload.config";

// Global set to track registered tools and prevent duplicates
const registeredToolsGlobal = new Set<string>();

const handler = createMcpHandler(
	async (server) => {
		const payload = await getPayload({
			config: payloadConfig,
		});

		// Get actual config from payload instance
		const actualConfig = payload.config;

		if (!isMCPPluginEnabled(actualConfig)) {
			// Check if MCP plugin is enabled
			console.warn("[MCP Endpoint] MCP plugin is not configured or enabled");
			throw new Error(
				"MCP plugin is not configured. Please add mcpPlugin to your Payload config.",
			);
		}

		// Get plugin state from config
		const pluginState = getMCPPluginState(actualConfig);
		if (!pluginState) {
			throw new Error("MCP plugin state not found in config");
		}

		const config = pluginState.config;

		if (config.debug) {
			console.log("[MCP Endpoint] Initializing MCP server...");
			const collectionNames = config.collections.map((c) =>
				typeof c === "string" ? c : c.slug,
			);
			console.log(
				`[MCP Endpoint] Collections configured: ${collectionNames.join(", ")}`,
			);
		}

		// Generate tools for configured collections using the plugin
		const toolGenerationResult = await generateTools(payload, config);

		if (!toolGenerationResult.success && config.debug) {
			console.warn(
				"[MCP Endpoint] Tool generation encountered errors:",
				toolGenerationResult.errors,
			);
		}

		if (config.debug) {
			console.log(
				`[MCP Endpoint] Generated ${toolGenerationResult.tools.length} tools`,
			);
			console.log(
				"[MCP Endpoint] Tool names:",
				toolGenerationResult.tools.map((t: GeneratedTool) => t.name).join(", "),
			);
		}

		// Register all generated tools from plugin
		// Check if tools are already registered to prevent duplicates

		for (const tool of toolGenerationResult.tools) {
			// Skip if already registered globally
			if (registeredToolsGlobal.has(tool.name)) {
				if (config.debug) {
					console.log(
						`[MCP Endpoint] Tool '${tool.name}' already registered, skipping`,
					);
				}
				continue;
			}

			try {
				server.tool(
					tool.name,
					tool.description,
					// If tool.schema is a ZodType, use .shape; otherwise pass as is or fallback to {}
					tool.schema &&
						typeof tool.schema === "object" &&
						"shape" in tool.schema
						? (tool.schema as any).shape
						: typeof tool.schema === "object"
							? tool.schema
							: {},
					async (args, context) => {
						// Resolve tenant context for tenant-aware tools
						let tenantContext:
							| {
									tenantId: string | number;
									tenantSlug?: string;
									tenantDomain?: string;
									isTenantAware: boolean;
							  }
							| undefined;

						if (tool.isTenantAware) {
							// Import tenant resolver

							const headersList = await headers();

							const resolvedTenant = await resolveTenantFromHeaders(
								headersList,
								payload,
							);

							if (resolvedTenant) {
								tenantContext = {
									tenantId: resolvedTenant.id,
									tenantSlug: resolvedTenant.slug,
									tenantDomain: resolvedTenant.domain,
									isTenantAware: true,
								};

								if (config.debug) {
									console.log(
										`[MCP Tool: ${tool.name}] Resolved tenant:`,
										resolvedTenant.slug || resolvedTenant.id,
									);
								}
							} else if (config.debug) {
								console.warn(
									`[MCP Tool: ${tool.name}] Failed to resolve tenant from headers`,
								);
							}
						}

						// Tool handler already returns properly formatted ToolResponse
						// No need to wrap again - just pass through
						return tool.handler(args, {
							...context,
							payload,
							collectionConfig:
								payload.collections[tool.collectionSlug as CollectionSlug]
									?.config,
							server,
							authInfo: context.authInfo as ExtendedAuthInfo,
							tenantContext,
						});
					},
				);

				// Mark as registered globally
				registeredToolsGlobal.add(tool.name);

				if (config.debug) {
					console.log(`[MCP Endpoint] Registered tool '${tool.name}'`);
				}
			} catch (error) {
				const errorMessage = (error as Error).message;

				// If already registered, just log and continue
				if (errorMessage.includes("already registered")) {
					if (config.debug) {
						console.log(
							`[MCP Endpoint] Tool '${tool.name}' already exists, skipping`,
						);
					}
					continue;
				}

				// Log other errors
				console.error(
					`[MCP Endpoint] Failed to register tool '${tool.name}':`,
					error,
				);
				if (config.debug) {
					console.error("Tool details:", {
						name: tool.name,
						description: tool.description,
						schema: tool.schema,
					});
				}
			}
		}

		// Update plugin state with generated tools
		pluginState.tools = toolGenerationResult.tools;
		pluginState.initialized = true;
		if (toolGenerationResult.errors) {
			pluginState.initializationErrors = toolGenerationResult.errors.map(
				(e: { error: string }) => e.error,
			);
		}

		return server;
	},
	{
		instructions: `You are a helpful assistant that manages almost everything on theis payload cms. Use the provided tools to add, remove, and get collections and data. Always respond in JSON format with a "content" field containing an array of text objects.
		
			You are an AI assistant with access to a Payload CMS via MCP tools. 

You can perform CRUD operations on configured collections.

Available operations for each collection:
- find_{collection}: Search and list documents with filters, pagination, and sorting
- get_{collection}: Retrieve a single document by ID
- create_{collection}: Create a new document
- update_{collection}: Update an existing document (supports partial updates)
- delete_{collection}: Delete a document by ID

All operations respect Payload's access control rules. Unauthorized requests will be rejected.

When using these tools:
1. Always provide required fields for create operations
2. Use proper field types and validation
3. Check access permissions before making requests
4. Handle errors gracefully

The CMS is multi-tenant aware - results will be automatically filtered based on the current user's tenant access.
		`,
		serverInfo: {
			name: "Flash Turbo CMS",
			version: "1.0.1",
		},
	},
	{
		basePath: "/api/llm",
		redisUrl: process.env.REDIS_URL || "redis://localhost:6379",
		verboseLogs: true, // Enable verbose logging for debugging
	},
);

type MyAuthInfo = AuthInfo & {
	user?: TypedUser;
	permissions?: SanitizedPermissions;
	isSuperAdmin?: boolean; // Flag for system-level access
};

const withMcpAuth = experimental_withMcpAuth(
	handler,
	async (_req) => {
		try {
			const headersList = await headers();
			const aiAccessToken =
				headersList.get("x-ai-access") || headersList.get("x-ai-secret");

			// Check for AI system token first
			if (aiAccessToken && process.env.PAYLOAD_AI_SECRET) {
				if (aiAccessToken === process.env.PAYLOAD_AI_SECRET) {
					// Silently grant AI system access (comment out to reduce log noise)
					// console.log("[MCP Auth] AI system access granted with PAYLOAD_AI_SECRET");
					// Return system-level auth with super admin flag
					const authInfo: MyAuthInfo = {
						token: aiAccessToken,
						clientId: "system-ai",
						scopes: ["*"],
						isSuperAdmin: true, // Mark as super admin for overrideAccess
					};
					return authInfo;
				}
				console.warn("[MCP Auth] Invalid AI access token provided");
			}

			// Fall back to normal Payload authentication
			const payload = await getPayload({
				config: payloadConfig,
			});

			const user = await payload.auth({
				headers: headersList,
			});

			const authInfo: MyAuthInfo = {
				token: user.responseHeaders?.get("x-payload-token") || "",
				clientId: user?.user?.id || "",
				scopes: [],
				user: user.user ?? undefined,
				permissions: user.permissions || [],
				isSuperAdmin: false,
			};
			return authInfo;
		} catch (error) {
			console.error("Error in auth middleware:", error);
			return undefined;
		}
	},
	{
		required: true,
	},
);

export { withMcpAuth as DELETE, withMcpAuth as GET, withMcpAuth as POST };
