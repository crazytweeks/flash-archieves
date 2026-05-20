"use client";

import type { ChatInputOptions } from "../chat/ChatInput";
import type { ChatMessageData } from "../chat/ChatInterface";
import type { ToolCall } from "../chat/ChatMessage";

export interface AIServiceConfig {
	baseUrl?: string;
	apiKey?: string;
	timeout?: number;
}

export interface MCPToolRequest {
	name: string;
	arguments: Record<string, unknown>;
}

export interface MCPToolResponse {
	id: string;
	name: string;
	result: unknown;
	error?: string;
	status: "success" | "error";
}

export class AIService {
	private config: AIServiceConfig;
	private baseUrl: string;
	private conversationHistory: Array<{ role: string; content: string }> = [];

	constructor(config: AIServiceConfig = {}) {
		this.config = {
			timeout: 30000,
			...config,
		};
		// Default to OpenAI endpoint, fallback to MCP
		this.baseUrl = config.baseUrl || "/api/ai/chat";
	}

	/**
	 * Send a message to the AI and optionally execute MCP tools
	 */
	async sendMessage(
		message: string,
		options?: ChatInputOptions,
	): Promise<ChatMessageData> {
		try {
			// Add user message to history
			this.conversationHistory.push({
				role: "user",
				content: message,
			});

			// Build the request payload
			const enableTools = options?.enableTools ?? false;
			const selectedTools = options?.selectedTools ?? [];
			const payload = {
				message,
				enableTools,
				selectedTools,
				conversationHistory: this.conversationHistory.slice(-10), // Keep last 10 messages
				timestamp: new Date().toISOString(),
			};

			// Use chat-with-tools endpoint if tools are enabled
			const endpoint = enableTools ? "/api/ai/chat-with-tools" : this.baseUrl;

			// Make the API request
			const response = await fetch(endpoint, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Accept: "application/json",
				},
				body: JSON.stringify(payload),
				signal: AbortSignal.timeout(this.config.timeout ?? 30000),
			});

			if (!response.ok) {
				throw new Error(
					`API request failed: ${response.status} ${response.statusText}`,
				);
			}

			const data = await response.json();

			// Check for API-specific error
			if (!data.success && data.error) {
				throw new Error(data.error);
			}

			// Parse tool calls if present
			const toolCalls: ToolCall[] = [];
			if (data.toolCalls && Array.isArray(data.toolCalls)) {
				for (const tool of data.toolCalls) {
					toolCalls.push({
						id: tool.id || `tool-${Date.now()}-${tool.name}`,
						name: tool.name,
						arguments: tool.arguments || {},
						result: tool.result,
						status: tool.error ? "error" : tool.status || "success",
						error: tool.error,
					});
				}
			}

			const assistantMessage = {
				id: `assistant-${Date.now()}`,
				content: data.content || data.message || "No response received",
				role: "assistant" as const,
				timestamp: new Date(),
				toolCalls,
			};

			// Add assistant response to history
			this.conversationHistory.push({
				role: "assistant",
				content: assistantMessage.content,
			});

			return assistantMessage;
		} catch (error) {
			console.error("AI Service error:", error);

			return {
				id: `assistant-${Date.now()}`,
				content: `Error: ${error instanceof Error ? error.message : "Unknown error occurred"}`,
				role: "assistant",
				timestamp: new Date(),
			};
		}
	}

	/**
	 * Send message with streaming response (supports tools)
	 */
	async *sendMessageStream(
		message: string,
		options?: ChatInputOptions,
	): AsyncGenerator<
		| { type: "content"; content: string }
		| { type: "status"; message: string }
		| { type: "tool_call_start"; id: string; name: string; arguments: Record<string, unknown> }
		| { type: "tool_call_result"; id: string; name: string; result: unknown; status: string }
		| { type: "retry_progress"; tool: string; attempt: number; maxAttempts: number; status: string; message: string; arguments?: Record<string, unknown>; fixedArguments?: Record<string, unknown>; originalArguments?: Record<string, unknown>; error?: string }
		| { type: "done" }
		| { type: "error"; message: string },
		void,
		unknown
	> {
		try {
			// Add user message to history
			this.conversationHistory.push({
				role: "user",
				content: message,
			});

			// Use chat-with-tools endpoint if tools are enabled
			const enableTools = options?.enableTools ?? false;
			const selectedTools = options?.selectedTools ?? [];
			const endpoint = enableTools ? "/api/ai/chat-with-tools" : `${this.baseUrl}/stream`;

			const response = await fetch(endpoint, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Accept: "text/event-stream",
				},
				body: JSON.stringify({
					message,
					conversationHistory: this.conversationHistory.slice(-10),
					enableTools,
					selectedTools,
					stream: true,
				}),
				signal: AbortSignal.timeout(this.config.timeout ?? 60000),
			});

			if (!response.ok) {
				const errorText = await response.text();
				throw new Error(`Request failed: ${response.status} - ${errorText}`);
			}

			if (!response.body) {
				throw new Error("No response body available for streaming");
			}

			const reader = response.body.getReader();
			const decoder = new TextDecoder();
			let buffer = "";
			let fullContent = "";

			while (true) {
				const { done, value } = await reader.read();

				if (done) {
					// Add complete assistant response to history
					if (fullContent) {
						this.conversationHistory.push({
							role: "assistant",
							content: fullContent,
						});
					}
					break;
				}

				buffer += decoder.decode(value, { stream: true });
				const lines = buffer.split("\n");
				buffer = lines.pop() || "";

				for (const line of lines) {
					if (line.startsWith("data: ")) {
						const data = line.slice(6);

						if (data === "[DONE]") {
							yield { type: "done" };
							return;
						}

						try {
							const parsed = JSON.parse(data);
							
							// Handle different message types
							if (parsed.type === "content") {
								fullContent += parsed.data.content;
								yield { type: "content", content: parsed.data.content };
							} else if (parsed.type === "status") {
								yield { type: "status", message: parsed.data.message };
							} else if (parsed.type === "tool_call_start") {
								yield {
									type: "tool_call_start",
									id: parsed.data.id,
									name: parsed.data.name,
									arguments: parsed.data.arguments,
								};
							} else if (parsed.type === "tool_call_result") {
								yield {
									type: "tool_call_result",
									id: parsed.data.id,
									name: parsed.data.name,
									result: parsed.data.result,
									status: parsed.data.status,
								};
							} else if (parsed.type === "retry_progress") {
								yield {
									type: "retry_progress",
									tool: parsed.data.tool,
									attempt: parsed.data.attempt,
									maxAttempts: parsed.data.maxAttempts,
									status: parsed.data.status,
									message: parsed.data.message,
									arguments: parsed.data.arguments,
									fixedArguments: parsed.data.fixedArguments,
									originalArguments: parsed.data.originalArguments,
									error: parsed.data.error,
								};
							} else if (parsed.type === "done") {
								yield { type: "done" };
								return;
							} else if (parsed.type === "error") {
								yield { type: "error", message: parsed.data.message };
								throw new Error(parsed.data.message);
							} else if (parsed.content) {
								// Legacy format support
								fullContent += parsed.content;
								yield { type: "content", content: parsed.content };
							}
						} catch (e) {
							console.error("Failed to parse SSE data:", e);
						}
					}
				}
			}
		} catch (error) {
			console.error("AI Service streaming error:", error);
			throw error;
		}
	}

	/**
	 * Execute a specific MCP tool
	 */
	async executeTool(toolRequest: MCPToolRequest): Promise<MCPToolResponse> {
		try {
			const response = await fetch(this.baseUrl, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Accept: "application/json",
				},
				body: JSON.stringify({
					method: "tools/call",
					params: {
						name: toolRequest.name,
						arguments: toolRequest.arguments,
					},
				}),
				signal: AbortSignal.timeout(this.config.timeout ?? 30000),
			});

			if (!response.ok) {
				throw new Error(`Tool execution failed: ${response.status}`);
			}

			const data = await response.json();

			return {
				id: `tool-${Date.now()}-${toolRequest.name}`,
				name: toolRequest.name,
				result: data.result,
				status: "success",
			};
		} catch (error) {
			return {
				id: `tool-${Date.now()}-${toolRequest.name}`,
				name: toolRequest.name,
				result: null,
				error: error instanceof Error ? error.message : "Unknown error",
				status: "error",
			};
		}
	}

	/**
	 * Get available AI tools
	 */
	async getAvailableTools(): Promise<string[]> {
		// OpenAI tools are defined in the API endpoint
		// These match the tools defined in /api/ai/chat/route.ts
		return ["get_store_stats", "search_products", "get_recent_orders"];
	}

	/**
	 * Clear conversation history
	 */
	clearHistory(): void {
		this.conversationHistory = [];
	}

	/**
	 * Get conversation history
	 */
	getHistory(): Array<{ role: string; content: string }> {
		return [...this.conversationHistory];
	}

	/**
	 * Export conversation history
	 */
	exportHistory(): string {
		return JSON.stringify(this.conversationHistory, null, 2);
	}

	/**
	 * Check service health
	 */
	async checkHealth(): Promise<{
		status: "connected" | "disconnected" | "error";
		message?: string;
	}> {
		try {
			const response = await fetch(this.baseUrl, {
				method: "GET",
				signal: AbortSignal.timeout(5000),
			});

			if (response.ok) {
				return { status: "connected" };
			}

			return { status: "error", message: `HTTP ${response.status}` };
		} catch (error) {
			return {
				status: "error",
				message: error instanceof Error ? error.message : "Connection failed",
			};
		}
	}
}

// Singleton instance for the application
let aiServiceInstance: AIService | null = null;

/**
 * Get the singleton AI service instance
 */
export function getAIService(config?: AIServiceConfig): AIService {
	if (!aiServiceInstance) {
		aiServiceInstance = new AIService(config);
	}
	return aiServiceInstance;
}

/**
 * Reset the AI service instance (useful for testing or reconfiguration)
 */
export function resetAIService(): void {
	aiServiceInstance = null;
}
