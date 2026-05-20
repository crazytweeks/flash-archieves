import { headers } from "next/headers";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getPayload, type SanitizedPermissions, type TypedUser } from "payload";
import { getOpenAIClient } from "@/lib/ai";
import {
	generateTools,
	getMCPPluginState,
} from "@/lib/plugins/mcpPlugin/index";
import { resolveTenantFromHeaders } from "@/lib/plugins/mcpPlugin/utils/resolveTenant";
import payloadConfig from "@/payload.config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ToolCallResponse {
	id: string;
	name: string;
	result: unknown;
	status: "success" | "error";
	error?: string;
}

/**
 * POST /api/ai/chat-with-tools
 *
 * OpenAI chat endpoint with MCP tool calling support
 *
 * Authentication: Required (Payload session)
 *
 * Request body:
 * {
 *   message: string;
 *   conversationHistory?: Array<{ role: string; content: string }>;
 *   enableTools?: boolean;
 *   selectedTools?: string[]; // Optional: specific tools to enable
 *   stream?: boolean; // Enable SSE streaming
 * }
 */
export async function POST(request: NextRequest) {
	try {
		const body = await request.json();
		const {
			message,
			conversationHistory = [],
			enableTools = false,
			selectedTools = [],
			stream = false,
		} = body;

		// Validate required fields
		if (!message || typeof message !== "string") {
			return NextResponse.json(
				{ success: false, error: "Message is required" },
				{ status: 400 },
			);
		}

		// Get OpenAI client
		const openai = getOpenAIClient();
		if (!openai) {
			return NextResponse.json(
				{
					success: false,
					error:
						"OpenAI API is not configured. Please set OPENAI_API_KEY environment variable.",
				},
				{ status: 503 },
			);
		}

		// Get authenticated user
		const payload = await getPayload({ config: payloadConfig });
		const user = await payload.auth({ headers: await headers() });

		if (!user?.user) {
			return NextResponse.json(
				{ success: false, error: "Authentication required" },
				{ status: 401 },
			);
		}

		// Get available MCP tools if enabled
		let availableTools: Array<{
			name: string;
			description: string;
			parameters: Record<string, unknown>;
		}> = [];

		if (enableTools) {
			try {
				const actualConfig = payload.config;
				const pluginState = getMCPPluginState(actualConfig);

				if (pluginState?.tools) {
					// Convert MCP tools to OpenAI function format
					availableTools = pluginState.tools
						.filter(
							(tool) =>
								selectedTools.length === 0 || selectedTools.includes(tool.name),
						)
						.map((tool) => ({
							name: tool.name,
							description: tool.description,
							parameters: {
								type: "object",
								properties: tool.schema || {},
								required: [], // TODO: Extract required fields from Zod schema
							},
						}));
				}
			} catch (error) {
				console.error("Error loading MCP tools:", error);
			}
		}

		// Build messages array
		const messages: Array<{
			role: "system" | "user" | "assistant" | "function";
			content: string;
			name?: string;
		}> = [
			{
				role: "system",
				content: `You are an intelligent AI assistant for Flash Turbo CMS, a multi-store e-commerce platform.
You help users manage their stores, products, orders, pages, and content.
${
	enableTools
		? `\nYou have access to tools that can interact with the CMS. When users ask about data or want to perform actions, use the appropriate tools.

IMPORTANT TOOL USAGE GUIDELINES:
1. When creating items (products, orders, etc.), ALWAYS provide reasonable data for all fields you know about:
   - For names/titles: Generate creative, realistic names based on the context
   - For descriptions: Write compelling, relevant descriptions
   - For prices: Use realistic price ranges (e.g., 9.99, 19.99, 29.99)
   - For quantities: Use reasonable defaults (e.g., 10, 50, 100)
   - For tags: Provide empty array [] as minimum
   - For status fields: Use "active", "draft", or "published" as appropriate
   
2. Don't call tools with empty objects {} - always provide at least basic data
3. If a tool fails due to missing fields, the system will automatically retry with fixes
4. Be creative but realistic - generate plausible product names, descriptions, and data
5. When asked to create "dummy" or "test" data, still make it look professional

Example: When creating a product called "Gaming Mouse", provide:
{
  "title": "Gaming Mouse",
  "description": "High-performance gaming mouse with RGB lighting and customizable buttons",
  "pricing": { "regularPrice": 29.99 },
  "status": "active",
  "tags": []
}`
		: ""
}
Be concise, helpful, and professional in your responses.`,
			},
			...conversationHistory.map((msg: { role: string; content: string }) => ({
				role: msg.role as "user" | "assistant",
				content: msg.content,
			})),
			{
				role: "user",
				content: message,
			},
		];

		// Call OpenAI API with or without tools
		const completionParams: {
			model: string;
			messages: typeof messages;
			temperature: number;
			max_tokens: number;
			tools?: unknown[];
			tool_choice?: string;
		} = {
			model: process.env.OPENAI_MODEL || "gpt-4o-mini",
			messages,
			temperature: 0.7,
			max_tokens: 2000,
		};

		if (enableTools && availableTools.length > 0) {
			completionParams.tools = availableTools.map((tool) => ({
				type: "function",
				function: {
					name: tool.name,
					description: tool.description,
					parameters: tool.parameters,
				},
			}));
			completionParams.tool_choice = "auto";
		}

		// If streaming is enabled, use SSE streaming response
		if (stream) {
			return createStreamingResponse(
				openai,
				completionParams,
				messages,
				enableTools,
				user,
			);
		}

		// OpenAI SDK requires dynamic params for tool calling
		let completion = await openai.chat.completions.create(
			// biome-ignore lint/suspicious/noExplicitAny: OpenAI SDK type flexibility
			completionParams as any,
		);
		const responseMessage = completion.choices[0]?.message;

		if (!responseMessage) {
			return NextResponse.json(
				{ success: false, error: "No response from OpenAI" },
				{ status: 500 },
			);
		}

		// Handle tool calls if present - implement tool calling loop
		const toolCalls: ToolCallResponse[] = [];
		let finalContent = responseMessage.content || "";

		// Tool calling loop: execute tools and get final response
		if (responseMessage.tool_calls && responseMessage.tool_calls.length > 0) {
			// Add assistant's tool call message to history
			const toolCallMessages = [...messages];
			toolCallMessages.push({
				role: "assistant" as const,
				content: responseMessage.content || "",
				// @ts-expect-error - OpenAI types are complex
				tool_calls: responseMessage.tool_calls,
			});

			// Execute all tool calls and collect results
			for (const toolCall of responseMessage.tool_calls) {
				try {
					// Type assertion for tool call - OpenAI uses 'function' property
					const tc = toolCall as {
						id: string;
						function: { name: string; arguments: string };
					};

					// Execute the tool via MCP endpoint (no controller in non-streaming mode)
					const toolResult = await executeToolViaMCP(
						tc.function.name,
						JSON.parse(tc.function.arguments),
						user,
						openai,
						10, // maxRetries
						undefined, // no controller in non-streaming
					);

					toolCalls.push({
						id: tc.id,
						name: tc.function.name,
						result: toolResult,
						status: "success",
					});

					// Add tool result to messages for next OpenAI call
					// CRITICAL: Use "tool" role with tool_call_id (not "function" with name)
					// OpenAI SDK types are outdated, API requires 'tool' role with tool_call_id
					// biome-ignore lint/suspicious/noExplicitAny: Required for OpenAI API compatibility
					toolCallMessages.push({
						role: "tool",
						tool_call_id: tc.id,
						content: JSON.stringify(toolResult),
					} as any);
				} catch (error) {
					const tc = toolCall as { id: string; function: { name: string } };
					const errorMessage =
						error instanceof Error ? error.message : "Tool execution failed";

					toolCalls.push({
						id: tc.id,
						name: tc.function.name,
						result: null,
						status: "error",
						error: errorMessage,
					});

					// Add error result to messages
					// OpenAI SDK types are outdated, API requires 'tool' role with tool_call_id
					// biome-ignore lint/suspicious/noExplicitAny: Required for OpenAI API compatibility
					toolCallMessages.push({
						role: "tool",
						tool_call_id: tc.id,
						content: JSON.stringify({ error: errorMessage }),
					} as any);
				}
			}

			// Second OpenAI call with tool results to get final synthesized answer
			const finalCompletionParams = {
				model: process.env.OPENAI_MODEL || "gpt-4o-mini",
				messages: toolCallMessages,
				temperature: 0.7,
				max_tokens: 2000,
			};

			// Second call with tool results to get synthesized response
			const finalCompletion = await openai.chat.completions.create(
				// biome-ignore lint/suspicious/noExplicitAny: OpenAI SDK type flexibility
				finalCompletionParams as any,
			);
			const finalMessage = finalCompletion.choices[0]?.message;

			if (finalMessage?.content) {
				finalContent = finalMessage.content;
			}

			// Update completion stats with combined usage
			completion = {
				...completion,
				usage: {
					prompt_tokens:
						(completion.usage?.prompt_tokens || 0) +
						(finalCompletion.usage?.prompt_tokens || 0),
					completion_tokens:
						(completion.usage?.completion_tokens || 0) +
						(finalCompletion.usage?.completion_tokens || 0),
					total_tokens:
						(completion.usage?.total_tokens || 0) +
						(finalCompletion.usage?.total_tokens || 0),
				},
			};
		}

		// Return response with final synthesized content
		return NextResponse.json({
			success: true,
			content: finalContent,
			role: responseMessage.role,
			toolCalls,
			availableToolsCount: availableTools.length,
			usage: {
				promptTokens: completion.usage?.prompt_tokens || 0,
				completionTokens: completion.usage?.completion_tokens || 0,
				totalTokens: completion.usage?.total_tokens || 0,
			},
		});
	} catch (error) {
		console.error("AI chat with tools error:", error);

		return NextResponse.json(
			{
				success: false,
				error: error instanceof Error ? error.message : "Internal server error",
			},
			{ status: 500 },
		);
	}
}

/**
 * Create a streaming SSE response for chat with tools
 */
async function createStreamingResponse(
	openai: NonNullable<ReturnType<typeof getOpenAIClient>>,
	completionParams: {
		model: string;
		messages: Array<{
			role: string;
			content: string;
			tool_calls?: unknown;
			tool_call_id?: string;
		}>;
		temperature: number;
		max_tokens: number;
		tools?: unknown[];
		tool_choice?: string;
	},
	messages: Array<{ role: string; content: string }>,
	enableTools: boolean,
	user: { user?: unknown; permissions?: unknown },
) {
	const encoder = new TextEncoder();

	// Helper to send SSE messages
	const sendSSE = (
		controller: ReadableStreamDefaultController,
		type: string,
		data: unknown,
	) => {
		const message = `data: ${JSON.stringify({ type, data })}\n\n`;
		controller.enqueue(encoder.encode(message));
	};

	const readable = new ReadableStream({
		async start(controller) {
			try {
				// Step 1: Send initial status
				sendSSE(controller, "status", { message: "Analyzing your request..." });

				// Step 2: Make initial OpenAI call (without streaming first to detect tool calls)
				// biome-ignore lint/suspicious/noExplicitAny: OpenAI SDK type flexibility
				const completion = await openai!.chat.completions.create(
					completionParams as any,
				);
				const responseMessage = completion.choices[0]?.message;

				if (!responseMessage) {
					sendSSE(controller, "error", { message: "No response from OpenAI" });
					controller.close();
					return;
				}

				// Step 3: Check for tool calls
				if (
					enableTools &&
					responseMessage.tool_calls &&
					responseMessage.tool_calls.length > 0
				) {
					// Build messages for tool execution
					const toolCallMessages = [...messages];
					toolCallMessages.push({
						role: "assistant" as const,
						content: responseMessage.content || "",
						// @ts-expect-error - OpenAI types are complex
						tool_calls: responseMessage.tool_calls,
					});

					// Execute each tool call
					const toolResults: Array<{
						id: string;
						name: string;
						result: unknown;
						status: "success" | "error";
					}> = [];

					for (const toolCall of responseMessage.tool_calls) {
						try {
							const tc = toolCall as {
								id: string;
								function: { name: string; arguments: string };
							};

							// Send tool call start status
							sendSSE(controller, "tool_call_start", {
								id: tc.id,
								name: tc.function.name,
								arguments: JSON.parse(tc.function.arguments),
							});

							// Execute the tool with retry progress updates
							const toolResult = await executeToolViaMCP(
								tc.function.name,
								JSON.parse(tc.function.arguments),
								user,
								openai,
								10, // maxRetries
								controller, // pass controller for UI updates
							); // Send tool call result
							sendSSE(controller, "tool_call_result", {
								id: tc.id,
								name: tc.function.name,
								result: toolResult,
								status: "success",
							});

							toolResults.push({
								id: tc.id,
								name: tc.function.name,
								result: toolResult,
								status: "success",
							});

							// Add to messages
							// biome-ignore lint/suspicious/noExplicitAny: Required for OpenAI API compatibility
							toolCallMessages.push({
								role: "tool",
								tool_call_id: tc.id,
								content: JSON.stringify(toolResult),
							} as any);
						} catch (error) {
							const tc = toolCall as {
								id: string;
								function: { name: string };
							};
							const errorMessage =
								error instanceof Error
									? error.message
									: "Tool execution failed";

							sendSSE(controller, "tool_call_result", {
								id: tc.id,
								name: tc.function.name,
								error: errorMessage,
								status: "error",
							});

							toolResults.push({
								id: tc.id,
								name: tc.function.name,
								result: null,
								status: "error",
							});

							// biome-ignore lint/suspicious/noExplicitAny: Required for OpenAI API compatibility
							toolCallMessages.push({
								role: "tool",
								tool_call_id: tc.id,
								content: JSON.stringify({ error: errorMessage }),
							} as any);
						}
					}

					// Step 4: Send status for final response generation
					sendSSE(controller, "status", {
						message: "Generating final response...",
					});

					// Step 5: Make final OpenAI call with streaming
					const finalCompletionParams = {
						model: process.env.OPENAI_MODEL || "gpt-4o-mini",
						messages: toolCallMessages,
						temperature: 0.7,
						max_tokens: 2000,
						stream: true as const,
					};

					// biome-ignore lint/suspicious/noExplicitAny: OpenAI SDK type flexibility
					const stream = await openai!.chat.completions.create(
						finalCompletionParams as any,
					);

					// Stream the final response
					// biome-ignore lint/suspicious/noExplicitAny: Stream type compatibility
					for await (const chunk of stream as any) {
						const content = chunk.choices[0]?.delta?.content || "";
						if (content) {
							sendSSE(controller, "content", { content });
						}
					}
				} else {
					// No tool calls - stream the response directly
					const streamParams = {
						...completionParams,
						stream: true as const,
					};

					// biome-ignore lint/suspicious/noExplicitAny: OpenAI SDK type flexibility
					const stream = await openai!.chat.completions.create(
						streamParams as any,
					);

					// biome-ignore lint/suspicious/noExplicitAny: Stream type compatibility
					for await (const chunk of stream as any) {
						const content = chunk.choices[0]?.delta?.content || "";
						if (content) {
							sendSSE(controller, "content", { content });
						}
					}
				}

				// Send done signal
				sendSSE(controller, "done", {});
				controller.close();
			} catch (error) {
				console.error("Streaming error:", error);
				sendSSE(controller, "error", {
					message: error instanceof Error ? error.message : "Streaming failed",
				});
				controller.close();
			}
		},
	});

	return new Response(readable, {
		headers: {
			"Content-Type": "text/event-stream",
			"Cache-Control": "no-cache",
			Connection: "keep-alive",
		},
	});
}

/**
 * Execute a tool via the internal MCP system with intelligent retry
 */
async function executeToolViaMCP(
	toolName: string,
	toolArguments: Record<string, unknown>,
	user: { user?: unknown; permissions?: unknown },
	openai?: NonNullable<ReturnType<typeof getOpenAIClient>>,
	maxRetries = 5, // Increased from 2 to 5
	controller?: ReadableStreamDefaultController, // For UI progress updates
): Promise<unknown> {
	let lastError: Error | null = null;
	const encoder = new TextEncoder();

	// Helper to send SSE events
	const sendRetryStatus = (type: string, data: unknown) => {
		if (controller) {
			const message = `data: ${JSON.stringify({ type, data })}\n\n`;
			controller.enqueue(encoder.encode(message));
		}
	};

	console.error(
		`🔵 [TOOL EXEC START] Tool: ${toolName}, Attempt 1/${maxRetries + 1}`,
	);
	console.error(`🔵 [TOOL ARGS] ${JSON.stringify(toolArguments, null, 2)}`);

	// Send initial attempt to UI
	sendRetryStatus("retry_progress", {
		tool: toolName,
		attempt: 1,
		maxAttempts: maxRetries + 1,
		status: "executing",
		message: `Executing ${toolName}...`,
		arguments: toolArguments,
	});

	for (let attempt = 0; attempt <= maxRetries; attempt++) {
		try {
			const payload = await getPayload({ config: payloadConfig });
			const actualConfig = payload.config;
			const pluginState = getMCPPluginState(actualConfig);

			if (!pluginState?.tools) {
				throw new Error("MCP tools not available");
			}

			// Find the tool
			const tool = pluginState.tools.find((t) => t.name === toolName);
			if (!tool) {
				throw new Error(`Tool '${toolName}' not found`);
			}

			// Resolve tenant context for tenant-aware tools
			let tenantContext:
				| {
						tenantId: string;
						tenantSlug: string;
						tenantDomain: string;
						isTenantAware: boolean;
				  }
				| undefined;
			if (tool.isTenantAware) {
				const headersList = await headers();

				console.log(`🔵 [TENANT RESOLUTION] Tool: ${toolName} is tenant-aware`);
				console.log(`🔵 [TENANT HEADERS] Host: ${headersList.get("host")}`);
				console.log(
					`🔵 [TENANT HEADERS] X-Tenant-ID: ${headersList.get("x-tenant-id")}`,
				);
				console.log(
					`🔵 [TENANT HEADERS] X-Tenant-Slug: ${headersList.get("x-tenant-slug")}`,
				);

				const resolvedTenant = await resolveTenantFromHeaders(
					headersList,
					payload,
				);

				if (resolvedTenant) {
					tenantContext = {
						tenantId: String(resolvedTenant.id),
						tenantSlug: String(resolvedTenant.slug),
						tenantDomain: String(resolvedTenant.domain),
						isTenantAware: true,
					};

					console.log(`🟢 [TENANT RESOLVED] Tenant ID: ${resolvedTenant.id}`);
					console.log(
						`🟢 [TENANT RESOLVED] Tenant Slug: ${resolvedTenant.slug}`,
					);
					console.log(
						`🟢 [TENANT RESOLVED] Tenant Domain: ${resolvedTenant.domain}`,
					);
				} else {
					console.error(
						`🔴 [TENANT ERROR] Failed to resolve tenant from headers for tool: ${toolName}`,
					);
				}
			}

			// Execute the tool handler directly
			const result = await tool.handler(toolArguments, {
				authInfo: {
					token: "",
					clientId: "",
					scopes: [],
					user: user.user as unknown as TypedUser,
					permissions: user.permissions as unknown as SanitizedPermissions,
				},
				payload,
				collectionConfig:
					payload.collections[
						tool.collectionSlug as keyof typeof payload.collections
					]?.config,
				server: null as never,
				tenantContext, // ✅ NOW PASSING TENANT CONTEXT!
			});

			// Check if result indicates an error (MCP tools return isError flag instead of throwing)
			if (
				result &&
				typeof result === "object" &&
				"isError" in result &&
				result.isError
			) {
				console.error(`🔴 [TOOL RESULT ERROR] Tool returned error flag`);
				// Extract error message from result
				const firstContent = result.content?.[0];
				let errorMessage = "Tool execution failed";
				if (firstContent && firstContent.type === "text") {
					try {
						const parsed = JSON.parse(firstContent.text);
						errorMessage = parsed.message || parsed.error || errorMessage;
					} catch {
						errorMessage = firstContent.text;
					}
				}
				throw new Error(errorMessage);
			}

			console.error(`🟢 [TOOL SUCCESS] Tool executed successfully`);
			return result;
		} catch (error) {
			lastError = error as Error;
			const errorMsg = error instanceof Error ? error.message : String(error);
			console.error(
				`🔴 [TOOL ERROR] Tool: ${toolName} - Attempt ${attempt + 1}/${maxRetries + 1}`,
			);
			console.error(`🔴 [ERROR MSG] ${errorMsg}`);

			// Send error to UI
			sendRetryStatus("retry_progress", {
				tool: toolName,
				attempt: attempt + 1,
				maxAttempts: maxRetries + 1,
				status: "error",
				message: `Error: ${errorMsg}`,
				error: errorMsg,
			});

			// If this is not the last attempt and we have OpenAI, try to analyze and fix the error
			if (attempt < maxRetries && openai) {
				console.error(`🟡 [RETRY START] Analyzing error for retry...`);

				// Send analyzing status to UI
				sendRetryStatus("retry_progress", {
					tool: toolName,
					attempt: attempt + 1,
					maxAttempts: maxRetries + 1,
					status: "analyzing",
					message: "AI analyzing error and suggesting fixes...",
				});

				try {
					const errorAnalysis = await analyzeAndFixToolError(
						openai,
						toolName,
						toolArguments,
						lastError,
					);

					if (errorAnalysis.canRetry && errorAnalysis.fixedArguments) {
						console.error(
							`🟢 [RETRY FIXED] Applying fixes:`,
							errorAnalysis.fixedArguments,
						);

						// Send fix applied to UI
						sendRetryStatus("retry_progress", {
							tool: toolName,
							attempt: attempt + 2,
							maxAttempts: maxRetries + 1,
							status: "retrying",
							message: `Applying fixes and retrying (attempt ${attempt + 2}/${maxRetries + 1})...`,
							fixedArguments: errorAnalysis.fixedArguments,
							originalArguments: toolArguments,
						});

						// Update arguments for next retry
						Object.assign(toolArguments, errorAnalysis.fixedArguments);
						console.error(`🟢 [RETRY ATTEMPT] Retrying with new args...`);
					} else {
						console.log(
							`[Tool Retry] Cannot automatically fix error: ${errorAnalysis.reason}`,
						);

						// Send retry skip to UI
						sendRetryStatus("retry_progress", {
							tool: toolName,
							attempt: attempt + 1,
							maxAttempts: maxRetries + 1,
							status: "failed",
							message: `Cannot fix automatically: ${errorAnalysis.reason}`,
						});
						break;
					}
				} catch (analysisError) {
					console.error(`[Tool Retry] Error analysis failed:`, analysisError);

					// Send analysis failure to UI
					sendRetryStatus("retry_progress", {
						tool: toolName,
						attempt: attempt + 1,
						maxAttempts: maxRetries + 1,
						status: "failed",
						message: "Error analysis failed",
					});
					break;
				}
			}
		}
	}

	throw lastError || new Error("Tool execution failed");
}

/**
 * Analyze tool execution error and attempt to fix arguments using AI
 */
async function analyzeAndFixToolError(
	openai: NonNullable<ReturnType<typeof getOpenAIClient>>,
	toolName: string,
	originalArguments: Record<string, unknown>,
	error: Error,
): Promise<{
	canRetry: boolean;
	fixedArguments?: Record<string, unknown>;
	reason: string;
}> {
	const errorMessage = error.message;

	// Check if it's a validation error with missing required fields (match both singular and plural)
	const missingFieldsMatch = errorMessage.match(
		/The following fields? (?:is|are) invalid: (.+)/,
	);

	if (!missingFieldsMatch) {
		console.error(
			`🔴 [RETRY SKIP] Error doesn't match validation pattern: ${errorMessage}`,
		);
		return {
			canRetry: false,
			reason: "Not a field validation error",
		};
	}

	const invalidFields = missingFieldsMatch[1].split(", ");

	console.log(`[Tool Retry] Analyzing missing fields:`, invalidFields);

	// Check for SKU uniqueness conflict
	if (invalidFields.includes("sku") && originalArguments.sku) {
		console.log(
			`🔴 [SKU CONFLICT] SKU "${originalArguments.sku}" already exists - generating new unique SKU`,
		);
		// Generate new unique SKU with timestamp
		const baseSku = String(originalArguments.sku)
			.replace(/-\d+$/, "")
			.substring(0, 4)
			.toUpperCase();
		originalArguments.sku = `${baseSku}-${Date.now().toString().slice(-6)}`;
		console.log(`🟢 [SKU GENERATED] New SKU: ${originalArguments.sku}`);
	}

	// Check if arguments are completely empty
	const hasAnyData = Object.keys(originalArguments).length > 0;
	if (!hasAnyData) {
		console.log(
			`[Tool Retry] Arguments are completely empty - providing comprehensive defaults`,
		);
	}

	// Use AI to suggest fixes
	const fixPrompt = `You are helping to fix a tool execution error. The tool "${toolName}" failed because these fields are invalid or missing: ${invalidFields.join(", ")}.

Original arguments:
${JSON.stringify(originalArguments, null, 2)}

Error message: ${errorMessage}

⚠️ CRITICAL - AUTO-INJECTED FIELDS:
These fields are automatically set by the system and should NEVER be included in your request:
- "Assigned Tenant" → DO NOT INCLUDE (auto-injected from authentication context)
- "Updated By" / "Created By" → DO NOT INCLUDE (auto-set from user session)

⚠️ COMMON FIELDS (Apply to ALL collections):
- "_status" field: ONLY valid values are "draft" or "published" (NOT "active", NOT "inactive")
- Relationship fields: Provide valid MongoDB ObjectId (24-char hex) OR null (if optional)
- Required fields: MUST be provided - cannot be null or omitted

Analyze the error and provide fixed arguments. Common fixes based on field names:

**Products Collection:**
- "Base Item" / "Item" → item: "EXISTING_ITEM_ID" (CRITICAL: Must be valid item ID - use flash_find_items first!)
- "Pricing > Regular Price" / "Pricing > Price" → pricing: { price: 149.99, currency: "INR" }
- "Title" → title: "Product Name"
- "Description" → description: "Product description"
- "Status" → _status: "published" or "draft" (ONLY these two values!)
- "Type" → type: "internal" or "external"

**Items Collection:**
- "Name" → name: "Item Name"
- "SKU" → sku: "ITEM-001" (must be unique! If "invalid" error, SKU already exists - increment: ITEM-002, ITEM-003, etc.)
- "Description" → description: "Item description"
- Items use Payload drafts system - DO NOT include "_status" field
- "Category" → category: null or valid category ObjectId
- "Brand" → brand: null or valid brand ObjectId
- ⚠️ SKU UNIQUENESS: If you get "sku field is invalid" error, the SKU already exists. Generate a NEW unique SKU by:
  * Adding timestamp: ITEM-${Date.now()}
  * Or incrementing number: HEAD-001 → HEAD-002 → HEAD-003
  * Or using random suffix: HEAD-A1B2

**CRITICAL WORKFLOW for Products:**
Products REQUIRE a valid item ID. You MUST:
1. FIRST: Search for existing item with flash_find_items, OR
2. Create new item with flash_create_items
3. Get the item's ID from response
4. THEN: Use that item ID when creating product

**Orders:**
- "Customer" → customer: "guest"
- "Items" → items: []
- "Total" → total: 0
- "Status" → status: "pending"

**Pages/Posts:**
- "Title" → title: "Page Title"
- "Slug" → slug: "page-slug"
- "Status" → status: "published"
- "Content" → content: ""

**General Rules:**
1. NEVER include "tenant", "updatedBy", or "createdBy" fields - they are auto-injected
2. If "Assigned Tenant" is missing, IGNORE it - the system will handle it automatically
3. For relationship fields (category, brand), use null or valid IDs
4. For required text fields, provide reasonable defaults
5. For arrays, provide empty arrays [] if no data
6. For prices, use decimal format: 9.99, 19.99, 29.99
7. For status fields, use: "active", "draft", "published"
8. If creating a product variation, Base Item would need a parent product ID - otherwise set to null

${Object.keys(originalArguments).length === 0 ? "\n**CRITICAL**: Original arguments are EMPTY. You must provide ALL essential fields including title, description, pricing, tags, status, etc. (but NOT tenant - it's auto-injected)" : ""}

Respond with ONLY a JSON object containing:
{
  "canRetry": true,
  "fixedArguments": { 
    // ALL missing fields with appropriate defaults
    // Merge these with original arguments
  },
  "reason": "explanation of what was fixed"
}`;

	try {
		const completion = await openai.chat.completions.create({
			model: process.env.OPENAI_MODEL || "gpt-4o-mini",
			messages: [
				{
					role: "system",
					content:
						"You are an expert at analyzing API errors and suggesting fixes. Always respond with valid JSON.",
				},
				{
					role: "user",
					content: fixPrompt,
				},
			],
			temperature: 0.3,
			max_tokens: 500,
			response_format: { type: "json_object" },
		});

		const responseContent = completion.choices[0]?.message?.content;
		if (!responseContent) {
			return {
				canRetry: false,
				reason: "No response from AI error analysis",
			};
		}

		const analysis = JSON.parse(responseContent) as {
			canRetry: boolean;
			fixedArguments?: Record<string, unknown>;
			reason: string;
		};

		// Filter out auto-injected fields that should never be provided by AI
		if (analysis.fixedArguments) {
			const autoInjectedFields = ["tenant", "updatedBy", "createdBy"];
			for (const field of autoInjectedFields) {
				if (field in analysis.fixedArguments) {
					console.log(`🟠 [FILTER] Removing auto-injected field: ${field}`);
					delete analysis.fixedArguments[field];
				}
			}

			// Filter out placeholder values that AI shouldn't use literally
			const placeholderPatterns = ["VALID_ID_HERE", "SOME_ID"];

			for (const [key, value] of Object.entries(analysis.fixedArguments)) {
				if (
					typeof value === "string" &&
					placeholderPatterns.some((p) => value.includes(p))
				) {
					console.log(
						`🔴 [FILTER] Removing placeholder value for ${key}: ${value}`,
					);
					delete analysis.fixedArguments[key];
				}
			}
		}

		return analysis;
	} catch (analysisError) {
		console.error("[Tool Retry] AI analysis failed:", analysisError);

		// Fallback: Apply common fixes for known field types
		const fixedArguments: Record<string, unknown> = { ...originalArguments };
		const isEmptyArgs = Object.keys(originalArguments).length === 0;

		console.error(`🟠 [FALLBACK] Tool: ${toolName}`);
		console.error(
			`🟠 [FALLBACK] isEmpty: ${isEmptyArgs}, hasProduct: ${toolName.includes("product")}, hasCreate: ${toolName.includes("create")}`,
		);

		// If creating products/items and args are empty, provide comprehensive defaults
		if (
			isEmptyArgs &&
			(toolName.includes("product") ||
				toolName.includes("item") ||
				toolName.includes("create"))
		) {
			console.error(
				`🟢 [FALLBACK TRIGGERED] Providing comprehensive defaults for ${toolName}`,
			);

			if (toolName.includes("product")) {
				// Products need: title, description, pricing.price, type, item (required)
				fixedArguments.title = "New Product";
				fixedArguments.description = "Product description";
				fixedArguments._status = "draft"; // Only "draft" or "published"
				fixedArguments.pricing = { price: 29.99, currency: "INR" };
				fixedArguments.type = "internal";
				// CRITICAL: Cannot provide item field - requires valid item ID from database
				console.error(
					`🔴 [FALLBACK] Cannot create product without valid item ID`,
				);
			} else if (toolName.includes("item")) {
				// Items need: name, sku, description (uses drafts, no _status field)
				fixedArguments.name = "New Item";
				fixedArguments.sku = `ITEM-${Date.now()}`;
				fixedArguments.description = "Item description";
				// DO NOT add _status - items use Payload drafts system
			}
			// NOTE: tenant is auto-injected by backend - DO NOT provide it
		} else {
			// Apply field-specific fixes for each invalid field
			for (const field of invalidFields) {
				if (field === "Tags") {
					fixedArguments.tags = [];
				} else if (field.includes("Price") || field.includes("Pricing")) {
					// Correct field name for products: pricing.price (not pricing.regularPrice)
					fixedArguments.pricing = { price: 29.99, currency: "INR" };
				} else if (field === "Assigned Tenant" || field === "Tenant") {
					// Skip tenant field - it's auto-injected by backend
					console.log(
						`🟠 [FALLBACK SKIP] Ignoring tenant field - auto-injected by system`,
					);
					// Loop will continue to next field automatically
				} else if (field === "Base Item") {
					// Base Item field is actually named "item" in products collection
					// Cannot provide default - requires valid item ID
					console.log(
						`🟠 [FALLBACK SKIP] Cannot auto-fix Base Item - requires valid item ID`,
					);
				} else if (field === "Title") {
					if (!fixedArguments.title) fixedArguments.title = "New Product";
				} else if (field === "Name") {
					if (!fixedArguments.name) fixedArguments.name = "New Item";
				} else if (field === "Description") {
					if (!fixedArguments.description)
						fixedArguments.description = toolName.includes("product")
							? "Product description"
							: "Item description";
				} else if (field === "Status" || field === "_status") {
					// Only "draft" or "published" are valid for _status field
					if (!fixedArguments._status) fixedArguments._status = "draft";
				} else if (field === "SKU") {
					if (!fixedArguments.sku) fixedArguments.sku = `ITEM-${Date.now()}`;
				} else if (field === "Stock" || field === "Quantity") {
					if (!fixedArguments.stock) fixedArguments.stock = 100;
				} else if (field === "Type") {
					if (!fixedArguments.type) fixedArguments.type = "internal";
				}
			}
		}

		if (Object.keys(fixedArguments).length > 0) {
			return {
				canRetry: true,
				fixedArguments,
				reason: isEmptyArgs
					? "Provided comprehensive defaults for empty arguments"
					: "Applied common field defaults",
			};
		}

		return {
			canRetry: false,
			reason: "Could not determine automatic fix",
		};
	}
}

/**
 * GET /api/ai/chat-with-tools
 *
 * Get available MCP tools and configuration
 */
export async function GET() {
	try {
		const payload = await getPayload({ config: payloadConfig });
		const actualConfig = payload.config;
		const pluginState = getMCPPluginState(actualConfig);
		const openai = getOpenAIClient();

		// Generate tools if not already initialized
		let toolsList = pluginState?.tools || [];
		if (toolsList.length === 0 && pluginState) {
			// console.log("[AI Chat Tools] Tools not initialized, generating now...");
			const toolGenerationResult = await generateTools(
				payload,
				pluginState.config,
			);
			if (toolGenerationResult.success) {
				// Update plugin state with generated tools
				pluginState.tools = toolGenerationResult.tools;
				pluginState.initialized = true;
				toolsList = toolGenerationResult.tools;
				// console.log(`[AI Chat Tools] Generated ${toolsList.length} tools`);
			} else {
				console.error(
					"[AI Chat Tools] Tool generation failed:",
					toolGenerationResult.errors,
				);
			}
		}

		const tools = toolsList.map((tool) => ({
			name: tool.name,
			description: tool.description,
			collection: tool.collectionSlug,
			operation: tool.operation,
		}));

		return NextResponse.json({
			success: true,
			configured: !!openai,
			model: process.env.OPENAI_MODEL || "gpt-4o-mini",
			toolsAvailable: tools.length,
			tools,
			message: openai
				? `Ready with ${tools.length} MCP tools`
				: "OpenAI API not configured",
		});
	} catch (error) {
		console.error("[AI Chat Tools] Error in GET endpoint:", error);
		return NextResponse.json(
			{
				success: false,
				error: error instanceof Error ? error.message : "Internal server error",
			},
			{ status: 500 },
		);
	}
}
