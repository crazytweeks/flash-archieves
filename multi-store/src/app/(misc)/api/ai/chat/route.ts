import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getOpenAIClient } from "@/lib/ai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/ai/chat
 *
 * OpenAI chat endpoint for basic conversation
 *
 * Authentication: Optional
 *
 * Request body:
 * {
 *   message: string;
 *   conversationHistory?: Array<{ role: string; content: string }>;
 * }
 */
export async function POST(request: NextRequest) {
	try {
		const body = await request.json();
		const { message, conversationHistory = [] } = body;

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

		// Build messages array from conversation history
		const messages: Array<{
			role: "system" | "user" | "assistant";
			content: string;
		}> = [
			{
				role: "system",
				content: `You are an intelligent AI assistant for a multi-store e-commerce CMS called Flash Turbo CMS. 
You help users manage their stores, products, orders, and provide insights.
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

		// Call OpenAI API
		const completion = await openai.chat.completions.create({
			model: process.env.OPENAI_MODEL || "gpt-4o-mini",
			messages,
			temperature: 0.7,
			max_tokens: 1000,
		});

		const responseMessage = completion.choices[0]?.message;

		if (!responseMessage) {
			return NextResponse.json(
				{ success: false, error: "No response from OpenAI" },
				{ status: 500 },
			);
		}

		// Return response
		return NextResponse.json({
			success: true,
			content: responseMessage.content || "",
			role: responseMessage.role,
			usage: {
				promptTokens: completion.usage?.prompt_tokens || 0,
				completionTokens: completion.usage?.completion_tokens || 0,
				totalTokens: completion.usage?.total_tokens || 0,
			},
		});
	} catch (error) {
		console.error("OpenAI API error:", error);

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
 * GET /api/ai/chat
 *
 * Check API health and configuration
 */
export async function GET() {
	const openai = getOpenAIClient();
	const isConfigured = !!openai;

	return NextResponse.json({
		success: true,
		configured: isConfigured,
		model: process.env.OPENAI_MODEL || "gpt-4o-mini",
		message: isConfigured
			? "OpenAI API is configured and ready"
			: "OpenAI API is not configured. Set OPENAI_API_KEY environment variable.",
	});
}
