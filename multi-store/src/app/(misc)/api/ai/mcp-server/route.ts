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
	generateTools,
	getMCPPluginState,
	isMCPPluginEnabled,
} from "@/lib/plugins/mcpPlugin/index";
import { resolveTenantFromHeaders } from "@/lib/plugins/mcpPlugin/utils/resolveTenant";
import payloadConfig from "@/payload.config";

/**
 * Dedicated MCP Server for AI Chat
 * Simplified version focused on AI Chat usage with StreamableHTTPClientTransport
 */

const registeredTools = new Set<string>();

const handler = createMcpHandler(
	async (server) => {
		const payload = await getPayload({ config: payloadConfig });
		const actualConfig = payload.config;

		if (!isMCPPluginEnabled(actualConfig)) {
			console.warn("[AI Chat MCP] MCP plugin is not configured");
			throw new Error("MCP plugin is not configured");
		}

		const pluginState = getMCPPluginState(actualConfig);
		if (!pluginState) {
			throw new Error("MCP plugin state not found");
		}

		const config = pluginState.config;

		console.log("[AI Chat MCP] Initializing MCP server for AI Chat...");
		console.log(`[AI Chat MCP] Collections: ${config.collections.map((c) => typeof c === "string" ? c : c.slug).join(", ")}`);

		// Generate tools
		const toolGenerationResult = await generateTools(payload, config);

		console.log(`[AI Chat MCP] Generated ${toolGenerationResult.tools.length} tools`);

		// Register all generated tools
		for (const tool of toolGenerationResult.tools) {
			if (registeredTools.has(tool.name)) {
				console.log(`[AI Chat MCP] Tool '${tool.name}' already registered, skipping`);
				continue;
			}

			try {
				server.tool(
					tool.name,
					tool.description,
					tool.schema &&
						typeof tool.schema === "object" &&
						"shape" in tool.schema
						? (tool.schema as any).shape
						: typeof tool.schema === "object"
							? tool.schema
							: {},
					async (args, context) => {
						let tenantContext:
							| {
									tenantId: string | number;
									tenantSlug?: string;
									tenantDomain?: string;
									isTenantAware: boolean;
							  }
							| undefined;

						if (tool.isTenantAware) {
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
							}
						}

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

				registeredTools.add(tool.name);
				console.log(`[AI Chat MCP] ✅ Registered tool: ${tool.name}`);
			} catch (error) {
				console.error(`[AI Chat MCP] Failed to register tool '${tool.name}':`, error);
			}
		}

		console.log(`[AI Chat MCP] Total tools registered: ${registeredTools.size}`);

		return server;
	},
	{
		instructions: `You are an intelligent AI assistant with access to Payload CMS via MCP tools.

Available operations:
- find_{collection}: Search and list documents
- get_{collection}: Get a single document by ID
- create_{collection}: Create new documents
- update_{collection}: Update existing documents
- delete_{collection}: Delete documents

Always provide required fields when creating documents. Handle errors gracefully.`,
		serverInfo: {
			name: "AI Chat MCP Server",
			version: "1.0.0",
		},
	},
	{
		basePath: "/api/ai/mcp-server",
		verboseLogs: true,
	},
);

type MyAuthInfo = AuthInfo & {
	user?: TypedUser;
	permissions?: SanitizedPermissions;
	isSuperAdmin?: boolean;
};

const withMcpAuth = experimental_withMcpAuth(
	handler,
	async (_req) => {
		try {
			const headersList = await headers();
			const aiAccessToken =
				headersList.get("x-ai-access") || headersList.get("x-ai-secret");

			// Check for AI system token
			if (aiAccessToken && process.env.PAYLOAD_AI_SECRET) {
				if (aiAccessToken === process.env.PAYLOAD_AI_SECRET) {
					console.log("[AI Chat MCP Auth] AI system access granted");
					const authInfo: MyAuthInfo = {
						token: aiAccessToken,
						clientId: "system-ai",
						scopes: ["*"],
						isSuperAdmin: true,
					};
					return authInfo;
				}
			}

			// Fall back to normal authentication
			const payload = await getPayload({ config: payloadConfig });
			const user = await payload.auth({ headers: headersList });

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
			console.error("[AI Chat MCP Auth] Error:", error);
			return undefined;
		}
	},
	{
		required: false,
	},
);

export { withMcpAuth as DELETE, withMcpAuth as GET, withMcpAuth as POST };

// Next.js route config
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
