import { openai } from "@ai-sdk/openai";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import {
	convertToModelMessages,
	experimental_createMCPClient,
	streamText,
	tool,
	type UIMessage,
} from "ai";
import z from "zod";

const tools = {
	items: tool({
		name: "items",
		description: "Manage items in the store",
		args: {},
		inputSchema: z.object({}),
		outputSchema: z.object({
			result: z.string().describe("Result of the operation"),
		}),

		execute: async (args, context) => {
			// Implement item management logic here
			return { result: "Item management executed" };
		},
	}),
};

/**
 * AI Chat with MCP Tools API Route
 *
 * Modern approach using:
 * - streamText with MCP client integration
 * - toUIMessageStreamResponse for streaming
 * - useChat hook on client side
 *
 * Features:
 * - Real-time streaming responses
 * - Tool calling with MCP protocol
 * - Reasoning step visibility
 * - Automatic UI updates
 */
export async function POST(req: Request) {
	try {
		// Parse request body
		const { messages }: { messages: UIMessage[] } = await req.json();

		// Initialize MCP client with StreamableHTTP transport
		// This connects to our dedicated MCP server at /api/ai/mcp-server
		// const httpTransport = new StreamableHTTPClientTransport(
		// 	new URL(`${process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3000"}/api/ai/mcp-server`),
		// );

		// const mcpClient = await experimental_createMCPClient({
		// 	transport: httpTransport,
		// 	name: "chat-mcp-client",
		// });

		// // Get all available MCP tools
		// const mcpTools = await mcpClient.tools();

		// console.log("[AI Chat MCP] Available tools:", Object.keys(mcpTools).length);

		// Stream response with MCP tools
		const result = streamText({
			model: openai("gpt-4o"), // Using GPT-4o for better tool calling
			messages: convertToModelMessages(messages),
			tools: tools,
			system: `You are an intelligent AI assistant with access to a comprehensive set of tools for managing e-commerce data.

**Available Capabilities:**
- Create, read, update, and delete products, items, categories
- Search and query inventory data
- Manage orders and shopping carts
- Access tenant-specific data
- Echo test commands

**Guidelines:**
1. Always use the appropriate tool for the user's request
2. Provide clear, concise responses
3. Show tool results to the user when helpful
4. Handle errors gracefully and suggest alternatives
5. For complex operations, break them into steps

**Data Creation Tips:**
- When creating items/products, always provide all required fields
- Use descriptive names and clear specifications
- Validate SKUs are unique before creation
- Set appropriate status (draft/published)

Be helpful, efficient, and accurate in your responses.`,
		});

		// Return streaming response compatible with useChat hook
		return result.toUIMessageStreamResponse();
	} catch (error) {
		console.error("[AI Chat MCP] Error:", error);
		return new Response(
			JSON.stringify({
				error: "Internal Server Error",
				details: error instanceof Error ? error.message : "Unknown error",
			}),
			{
				status: 500,
				headers: { "Content-Type": "application/json" },
			},
		);
	}
}
