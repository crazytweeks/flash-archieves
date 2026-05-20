/**
 * MCP Plugin for Payload CMS
 *
 * Automatically generates MCP (Model Context Protocol) tools for specified collections.
 * Each collection gets 5 CRUD operations: find, get, create, update, delete.
 *
 * @example
 * ```typescript
 * import { mcpPlugin } from '@/lib/plugins/mcpPlugin';
 *
 * export default buildConfig({
 *   plugins: [
 *     mcpPlugin({
 *       collections: ['products', 'orders', 'pages', 'posts'],
 *       toolPrefix: 'cms_',
 *       enableTenantFiltering: true
 *     }),
 *   ]
 * });
 * ```
 */

import type { Config, GlobalConfig, Plugin, SanitizedConfig } from "payload";
import { isSuperAdmin, isSuperAdminAccess } from "@/access/isSuperAdmin";
import type { MCPPluginConfig, MCPPluginState } from "./types";

/**
 * Default plugin configuration
 */
const defaultConfig: Partial<MCPPluginConfig> = {
	enableFind: true,
	enableGet: true,
	enableCreate: true,
	enableUpdate: true,
	enableDelete: true,
	toolPrefix: "",
	enableTenantFiltering: true,
	schemaGeneration: "auto",
	customTools: [],
	debug: false,
	maxFindLimit: 100,
	excludeFields: {},
};

const mcpCollection: GlobalConfig = {
	slug: "llm",
	admin: {
		group: "LLM",
		description: "LLM Server which handles multiple stores and products",
	},
	access: {
		read: isSuperAdminAccess,
	},
	fields: [
		{
			name: "name",
			type: "text",
			required: true,
		},
		{
			name: "description",
			type: "textarea",
		},
		{
			name: "isActive",
			type: "checkbox",
			defaultValue: true,
			admin: { position: "sidebar" },
		},
		{
			name: "openAIApiKey",
			type: "text",
			required: true,
			admin: {
				position: "sidebar",
				description:
					"Your OpenAI API key. You can get one from https://platform.openai.com/account/api-keys",
			},
		},
		{
			name: "config",
			type: "json",
		},
	],
};

/**
 * MCP Plugin for Payload CMS
 *
 * Generates MCP tools dynamically for specified collections.
 * Tools follow the pattern: {prefix}{operation}_{collection}
 *
 * @param userConfig - Plugin configuration options
 * @returns Payload CMS plugin function
 */
export const mcpPlugin = (userConfig: MCPPluginConfig): Plugin => {
	return (incomingConfig: Config): Config => {
		// Merge user config with defaults
		const pluginConfig: MCPPluginConfig = {
			...defaultConfig,
			...userConfig,
		};

		// Validate configuration
		if (!pluginConfig.collections || pluginConfig.collections.length === 0) {
			throw new Error(
				"[MCP Plugin] No collections specified in plugin configuration",
			);
		}

		// Log plugin initialization if debug enabled
		if (pluginConfig.debug) {
			console.log("[MCP Plugin] Initializing with config:", {
				collections: pluginConfig.collections,
				toolPrefix: pluginConfig.toolPrefix,
				enabledOperations: {
					find: pluginConfig.enableFind,
					get: pluginConfig.enableGet,
					create: pluginConfig.enableCreate,
					update: pluginConfig.enableUpdate,
					delete: pluginConfig.enableDelete,
				},
			});
		}

		// Create modified config
		const config: Config = {
			...incomingConfig,

			globals: [...(incomingConfig.globals || []), mcpCollection],

			// Store plugin state in config.custom for runtime access
			custom: {
				...incomingConfig.custom,
				mcpPluginState: {
					config: pluginConfig,
					tools: [],
					collectionConfigs: new Map(),
					initialized: false,
					initializationErrors: [],
				} satisfies MCPPluginState,
			},
		};

		// Tool generation will happen at runtime in the MCP endpoint
		// We store the configuration here for access during endpoint initialization

		// Log successful initialization
		if (pluginConfig.debug) {
			console.log("[MCP Plugin] Plugin registered successfully");
			const collectionNames = pluginConfig.collections.map((c) =>
				typeof c === "string" ? c : c.slug,
			);
			console.log(
				`[MCP Plugin] Will generate tools for: ${collectionNames.join(", ")}`,
			);
		}

		return config;
	};
};

/**
 * Helper to get plugin state from Payload config
 *
 * @param config - Payload config object (Config or SanitizedConfig)
 * @returns Plugin state or undefined if not configured
 */
export const getMCPPluginState = (
	config: Config | SanitizedConfig,
): MCPPluginState | undefined => {
	return (config.custom as Record<string, unknown>)?.mcpPluginState as
		| MCPPluginState
		| undefined;
};

/**
 * Helper to check if MCP plugin is enabled
 *
 * @param config - Payload config object (Config or SanitizedConfig)
 * @returns True if plugin is configured and enabled
 */
export const isMCPPluginEnabled = (
	config: Config | SanitizedConfig,
): boolean => {
	const state = getMCPPluginState(config);
	return state !== undefined && state.config.collections.length > 0;
};

export default mcpPlugin;
