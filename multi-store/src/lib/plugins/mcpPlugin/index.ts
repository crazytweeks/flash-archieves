/**
 * MCP Plugin Public API
 *
 * This is the main entry point for the MCP plugin.
 * Import from this file to use the plugin in your Payload config.
 */

// Main plugin export
export { getMCPPluginState, isMCPPluginEnabled, mcpPlugin } from "./plugin";

// Type exports
export type {
	CustomTool,
	ExtendedAuthInfo,
	FieldZodMapping,
	GeneratedTool,
	MCPPluginConfig,
	MCPPluginState,
	SchemaBuilderOptions,
	ToolContext,
	ToolGenerationResult,
	ToolHandler,
	ToolOperation,
	ToolResponse,
} from "./types";

// Utility exports
export { buildZodSchema } from "./utils/schemaBuilder";
export { generateTools, registerTools } from "./utils/toolGenerator";
// export { createAuthMiddleware } from './utils/auth'; // To be implemented
