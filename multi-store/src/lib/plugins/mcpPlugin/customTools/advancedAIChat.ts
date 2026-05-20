/**
 * Advanced AI Chat Tool
 *
 * Allows the AI assistant to interact with OpenAI API for:
 * - Advanced completions
 * - Embeddings generation
 * - Image generation (DALL-E)
 * - Function calling
 * - Custom prompts
 *
 * This is meta - an AI tool that lets AI use AI!
 */

import { z } from "zod";
import { getOpenAIClient } from "@/lib/ai";
import type { CustomTool } from "../types";

/**
 * Schema for advanced AI chat parameters
 */
const advancedAIChatSchema = z.object({
	operation: z
		.enum([
			"completion",
			"chat",
			"embedding",
			"image_generation",
			"function_call",
		])
		.describe("The OpenAI operation to perform"),
	prompt: z
		.string()
		.optional()
		.describe("The prompt for completion/chat operations"),
	messages: z
		.array(
			z.object({
				role: z.enum(["system", "user", "assistant"]),
				content: z.string(),
			}),
		)
		.optional()
		.describe("Messages array for chat operations"),
	model: z
		.string()
		.optional()
		.describe("OpenAI model to use (e.g., gpt-4o-mini, gpt-4o, dall-e-3)"),
	temperature: z
		.number()
		.min(0)
		.max(2)
		.optional()
		.describe("Sampling temperature (0-2)"),
	max_tokens: z.number().optional().describe("Maximum tokens to generate"),
	text_for_embedding: z
		.string()
		.optional()
		.describe("Text to generate embeddings for"),
	image_prompt: z.string().optional().describe("Prompt for image generation"),
	image_size: z
		.enum(["256x256", "512x512", "1024x1024", "1792x1024", "1024x1792"])
		.optional()
		.describe("Size for generated image"),
	functions: z
		.array(
			z.object({
				name: z.string(),
				description: z.string(),
				parameters: z.record(z.unknown()),
			}),
		)
		.optional()
		.describe("Functions for function calling"),
	top_p: z
		.number()
		.min(0)
		.max(1)
		.optional()
		.describe("Nucleus sampling parameter"),
	frequency_penalty: z
		.number()
		.min(-2)
		.max(2)
		.optional()
		.describe("Frequency penalty (-2 to 2)"),
	presence_penalty: z
		.number()
		.min(-2)
		.max(2)
		.optional()
		.describe("Presence penalty (-2 to 2)"),
});

/**
 * Advanced AI Chat Tool
 */
export const advancedAIChatTool: CustomTool = {
	name: "advanced_ai_chat",
	description: `Interact with OpenAI API for advanced AI operations. Supports:
- completion: Generate text completions
- chat: Multi-turn conversations with context
- embedding: Generate embeddings for semantic search
- image_generation: Generate images with DALL-E
- function_call: Call functions with structured outputs

Use this tool when you need to:
- Analyze complex data and generate insights
- Create summaries or reports
- Generate creative content
- Perform semantic analysis
- Generate images from descriptions
- Extract structured data from text

Examples:
1. Summarize data: operation="completion", prompt="Summarize the following..."
2. Chat with context: operation="chat", messages=[...]
3. Generate embeddings: operation="embedding", text_for_embedding="..."
4. Create image: operation="image_generation", image_prompt="A futuristic..."`,
	schema: advancedAIChatSchema.shape,
	handler: async (args, context) => {
		try {
			const openai = getOpenAIClient();
			if (!openai) {
				return {
					content: [
						{
							type: "text",
							text: JSON.stringify({
								error: "OpenAI API not configured",
								message:
									"OPENAI_API_KEY environment variable is not set. Please configure it to use this tool.",
							}),
						},
					],
				};
			}

			const params = advancedAIChatSchema.parse(args);
			const operation = params.operation;

			// Handle different operations
			switch (operation) {
				case "completion": {
					if (!params.prompt) {
						return {
							content: [
								{
									type: "text",
									text: JSON.stringify({
										error: "Missing prompt",
										message:
											"prompt field is required for completion operation",
									}),
								},
							],
						};
					}

					const completion = await openai.completions.create({
						model: params.model || "gpt-3.5-turbo-instruct",
						prompt: params.prompt,
						temperature: params.temperature ?? 0.7,
						max_tokens: params.max_tokens ?? 1000,
						top_p: params.top_p,
						frequency_penalty: params.frequency_penalty,
						presence_penalty: params.presence_penalty,
					});

					return {
						content: [
							{
								type: "text",
								text: JSON.stringify({
									success: true,
									operation: "completion",
									result: completion.choices[0]?.text || "",
									usage: completion.usage,
									model: completion.model,
								}),
							},
						],
					};
				}

				case "chat": {
					const messages =
						params.messages ||
						(params.prompt
							? [{ role: "user" as const, content: params.prompt }]
							: []);

					if (messages.length === 0) {
						return {
							content: [
								{
									type: "text",
									text: JSON.stringify({
										error: "Missing messages",
										message:
											"Either messages array or prompt is required for chat operation",
									}),
								},
							],
						};
					}

					const completion = await openai.chat.completions.create({
						model: params.model || "gpt-4o-mini",
						messages: messages,
						temperature: params.temperature ?? 0.7,
						max_tokens: params.max_tokens ?? 2000,
						top_p: params.top_p,
						frequency_penalty: params.frequency_penalty,
						presence_penalty: params.presence_penalty,
						functions: params.functions,
					});

					const responseMessage = completion.choices[0]?.message;

					return {
						content: [
							{
								type: "text",
								text: JSON.stringify({
									success: true,
									operation: "chat",
									result: {
										content: responseMessage?.content || "",
										function_call: responseMessage?.function_call,
									},
									usage: completion.usage,
									model: completion.model,
								}),
							},
						],
					};
				}

				case "embedding": {
					if (!params.text_for_embedding) {
						return {
							content: [
								{
									type: "text",
									text: JSON.stringify({
										error: "Missing text",
										message:
											"text_for_embedding field is required for embedding operation",
									}),
								},
							],
						};
					}

					const embedding = await openai.embeddings.create({
						model: params.model || "text-embedding-ada-002",
						input: params.text_for_embedding,
					});

					return {
						content: [
							{
								type: "text",
								text: JSON.stringify({
									success: true,
									operation: "embedding",
									result: {
										embedding: embedding.data[0]?.embedding,
										dimensions: embedding.data[0]?.embedding.length,
									},
									usage: embedding.usage,
									model: embedding.model,
								}),
							},
						],
					};
				}

				case "image_generation": {
					if (!params.image_prompt) {
						return {
							content: [
								{
									type: "text",
									text: JSON.stringify({
										error: "Missing image_prompt",
										message:
											"image_prompt field is required for image_generation operation",
									}),
								},
							],
						};
					}

					const image = await openai.images.generate({
						model: params.model || "dall-e-3",
						prompt: params.image_prompt,
						size: params.image_size || "1024x1024",
						quality: "standard",
						n: 1,
					});

					return {
						content: [
							{
								type: "text",
								text: JSON.stringify({
									success: true,
									operation: "image_generation",
									result: {
										url: image.data?.[0]?.url || null,
										revised_prompt: image.data?.[0]?.revised_prompt || null,
									},
									model: "dall-e-3",
								}),
							},
						],
					};
				}

				case "function_call": {
					if (!params.messages && !params.prompt) {
						return {
							content: [
								{
									type: "text",
									text: JSON.stringify({
										error: "Missing messages or prompt",
										message:
											"Either messages or prompt is required for function_call operation",
									}),
								},
							],
						};
					}

					if (!params.functions || params.functions.length === 0) {
						return {
							content: [
								{
									type: "text",
									text: JSON.stringify({
										error: "Missing functions",
										message:
											"functions array is required for function_call operation",
									}),
								},
							],
						};
					}

					const messages =
						params.messages ||
						(params.prompt
							? [{ role: "user" as const, content: params.prompt }]
							: []);

					const completion = await openai.chat.completions.create({
						model: params.model || "gpt-4o-mini",
						messages: messages,
						functions: params.functions,
						function_call: "auto",
						temperature: params.temperature ?? 0.7,
						max_tokens: params.max_tokens ?? 1000,
					});

					const responseMessage = completion.choices[0]?.message;

					return {
						content: [
							{
								type: "text",
								text: JSON.stringify({
									success: true,
									operation: "function_call",
									result: {
										content: responseMessage?.content,
										function_call: responseMessage?.function_call,
									},
									usage: completion.usage,
									model: completion.model,
								}),
							},
						],
					};
				}

				default:
					return {
						content: [
							{
								type: "text",
								text: JSON.stringify({
									error: "Invalid operation",
									message: `Operation '${operation}' is not supported`,
								}),
							},
						],
					};
			}
		} catch (error) {
			console.error("[advanced_ai_chat] Error:", error);
			return {
				content: [
					{
						type: "text",
						text: JSON.stringify({
							error: "Tool execution failed",
							message: error instanceof Error ? error.message : String(error),
						}),
					},
				],
			};
		}
	},
};
