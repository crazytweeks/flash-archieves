import type { NextRequest } from "next/server";
import { getOpenAIClient } from "@/lib/ai";

export const runtime = "edge";
export const dynamic = "force-dynamic";

/**
 * POST /api/ai/chat/stream
 *
 * OpenAI streaming chat endpoint with Server-Sent Events (SSE)
 *
 * Request Body:
 * {
 *   message: string;
 *   conversationHistory?: Array<{role: string, content: string}>;
 * }
 */
export async function POST(request: NextRequest) {
	try {
		const body = await request.json();
		const { message, conversationHistory = [] } = body;

		// Validate required fields
		if (!message || typeof message !== "string") {
			return new Response(
				JSON.stringify({ success: false, error: "Message is required" }),
				{ status: 400, headers: { "Content-Type": "application/json" } },
			);
		}

		// Get OpenAI client
		const openai = getOpenAIClient();
		if (!openai) {
			return new Response(
				JSON.stringify({
					success: false,
					error: "OpenAI API is not configured",
				}),
				{ status: 503, headers: { "Content-Type": "application/json" } },
			);
		}

		// Build messages array
		const messages: Array<{
			role: "system" | "user" | "assistant";
			content: string;
		}> = [
			{
				role: "system",
				content: `You are an intelligent AI assistant for Flash Turbo CMS, a multi-store e-commerce platform.
Help users with store management, product queries, order tracking, and provide helpful insights.
Be concise, professional, and friendly.`,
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

		const model = process.env.OPENAI_MODEL || "gpt-5-nano";
		// Create streaming response
		const stream = await openai.chat.completions.create({
			model: model,
			messages,
			stream: true,
			temperature: model.includes("gpt-5") ? undefined : 0.7,
			max_tokens: model.includes("gpt-5") ? undefined : 1000,
			max_completion_tokens: model.includes("gpt-5") ? 1000 : undefined,
		});

		// Create a TransformStream to handle the SSE
		const encoder = new TextEncoder();
		const readable = new ReadableStream({
			async start(controller) {
				try {
					for await (const chunk of stream) {
						const content = chunk.choices[0]?.delta?.content || "";
						if (content) {
							const data = `data: ${JSON.stringify({ content })}\n\n`;
							controller.enqueue(encoder.encode(data));
						}
					}
					// Send done signal
					controller.enqueue(encoder.encode("data: [DONE]\n\n"));
					controller.close();
				} catch (error) {
					console.error("Streaming error:", error);
					const errorData = `data: ${JSON.stringify({ error: "Stream error" })}\n\n`;
					controller.enqueue(encoder.encode(errorData));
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
	} catch (error) {
		console.error("OpenAI streaming error:", error);

		return new Response(
			JSON.stringify({
				success: false,
				error: error instanceof Error ? error.message : "Internal server error",
			}),
			{ status: 500, headers: { "Content-Type": "application/json" } },
		);
	}
}
