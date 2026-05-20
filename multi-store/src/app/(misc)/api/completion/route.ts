import { openai } from "@ai-sdk/openai";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import {
	convertToModelMessages,
	experimental_createMCPClient,
	generateText,
	streamText,
	tool,
	type UIMessage,
} from "ai";
import { headers } from "next/headers";
import { z } from "zod";

export async function POST(req: Request) {
	try {
		// Initialize an MCP client to connect to a `stdio` MCP server:
		// const transport = new StdioClientTransport({
		// 	command: "node",
		// 	args: ["src/stdio/dist/server.js"],
		// });

		// const stdioClient = await experimental_createMCPClient({
		// 	transport,
		// });

		// You can also connect to StreamableHTTP MCP servers
		const httpTransport = new StreamableHTTPClientTransport(
			new URL("http://localhost:3000/api/llm/mcp"),
		);
		const httpClient = await experimental_createMCPClient({
			transport: httpTransport,
			name: "http-client",
		});

		// // Alternatively, you can connect to a Server-Sent Events (SSE) MCP server:
		// const sseTransport = new SSEClientTransport(
		// 	new URL("http://localhost:3000/api/llm/sse"),
		// );

		// const sseClient = await experimental_createMCPClient({
		// 	transport: sseTransport,
		// 	name: "sse-client",
		// });

		// const toolSetOne = await stdioClient.tools();
		const toolSetTwo = await httpClient.tools();
		// const toolSetThree = await sseClient.tools();
		const tools = {
			// ...toolSetOne,
			...toolSetTwo,
			// ...toolSetThree, // note: this approach causes subsequent tool sets to override tools with the same name
		};

		const { messages }: { messages: UIMessage[] } = await req.json();

		const result = streamText({
			model: openai("gpt-5-mini"),
			messages: convertToModelMessages(messages),
			tools,
			system: "You are a helpful assistant.",
		});

		return result.toUIMessageStreamResponse();
	} catch (error) {
		console.log("error: ", error);
		return new Response("Internal Server Error", { status: 500 });
	}
}
