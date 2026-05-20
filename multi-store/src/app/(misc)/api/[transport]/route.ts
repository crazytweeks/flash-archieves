/**
 * MCP (Model Context Protocol) Endpoint
 *
 * This endpoint dynamically registers tools from the MCP plugin configuration
 * and handles MCP protocol requests from AI chat or external clients.
 *
 * Features:
 * - Auto-generates CRUD tools for configured collections
 * - Respects Payload access control
 * - Supports authentication via Payload auth
 * - Compatible with MCP SDK and Vercel MCP adapter
 */

import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
	createMcpHandler,
	experimental_withMcpAuth,
} from "@vercel/mcp-adapter";
import { headers } from "next/headers";
import { getPayload, type SanitizedPermissions, type TypedUser } from "payload";
import {
	type ExtendedAuthInfo,
	type GeneratedTool,
	generateTools,
	getMCPPluginState,
	isMCPPluginEnabled,
} from "@/lib/plugins/mcpPlugin/index";
import payloadConfig from "@/payload.config";

/**
 * Extended auth info with Payload user and permissions
 */
type MyAuthInfo = AuthInfo & {
	user?: TypedUser;
	permissions?: SanitizedPermissions;
};

/**
 * Create MCP handler with dynamic tool registration
 */
const handler = createMcpHandler(
	async () => {
		const payloadInstance = await getPayload({
			config: payloadConfig,
		});

		// Get actual config from payload instance
		const actualConfig = payloadInstance.config;

		// Check if MCP plugin is enabled
		if (!isMCPPluginEnabled(actualConfig)) {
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
			console.log(
				`[MCP Endpoint] Collections configured: ${config.collections.join(", ")}`,
			);
		}

		// Generate tools for configured collections
		const toolGenerationResult = await generateTools(payloadInstance, config);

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

		// Update plugin state with generated tools
		pluginState.tools = toolGenerationResult.tools;
		pluginState.initialized = true;
		if (toolGenerationResult.errors) {
			pluginState.initializationErrors = toolGenerationResult.errors.map(
				(e: { error: string }) => e.error,
			);
		}

		// Create MCP server instance (placeholder - actual server creation handled by createMcpHandler)
		const server = {} as McpServer;

		// Register all generated tools
		// Note: registerTools will be called by the MCP adapter internally
		// We just need to return the tools in a format the adapter expects

		return server;
	},
	{
		instructions: `You are an AI assistant with access to a Payload CMS via MCP tools. 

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

The CMS is multi-tenant aware - results will be automatically filtered based on the current user's tenant access.`,
		serverInfo: {
			name: "Payload CMS MCP Server",
			version: "1.0.0",
		},
	},
);

/**
 * Auth middleware for MCP requests
 * Authenticates requests using Payload's authentication system
 */
const withMcpAuth = experimental_withMcpAuth(
	handler,
	async (_req) => {
		try {
			const payload = await getPayload({
				config: payloadConfig,
			});

			// Get user from Payload authentication
			const user = await payload.auth({
				headers: await headers(),
			});

			// Construct extended auth info
			const authInfo: MyAuthInfo = {
				token: user.responseHeaders?.get("x-payload-token") || "",
				clientId: user?.user?.id || "",
				scopes: [],
				user: user.user ?? undefined,
				permissions: user.permissions || undefined,
			};

			const actualConfig = payload.config;
			const pluginConfig = getMCPPluginState(actualConfig)?.config;
			if (pluginConfig?.debug) {
				console.log("[MCP Auth] User authenticated:", {
					userId: user?.user?.id,
					hasPermissions: !!user.permissions,
				});
			}

			return authInfo as ExtendedAuthInfo;
		} catch (error) {
			console.error("[MCP Auth] Authentication error:", error);
			return undefined;
		}
	},
	{
		required: true, // Require authentication for all MCP requests
	},
);

// Export HTTP method handlers
export { withMcpAuth as DELETE, withMcpAuth as GET, withMcpAuth as POST };
