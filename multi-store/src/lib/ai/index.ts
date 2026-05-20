import OpenAI from "openai";
import type { z } from "zod";

export type AIOptions = {
	enabled?: boolean;
	model?: string;
	temperature?: number;
	prefix?: string; // used to keep outputs somewhat stable across runs
};

// Shared OpenAI client instance for use across the application
let _client: OpenAI | null = null;

function getClient(): OpenAI | null {
	if (_client) return _client;

	const apiKey = process.env.OPENAI_API_KEY;
	if (!apiKey) return null;

	_client = new OpenAI({ apiKey });
	return _client;
}

// Export the client instance for use with MCP plugin
export function getOpenAIClient(): OpenAI | null {
	return getClient();
}

export async function generateText(
	prompt: string,
	opts: AIOptions = {},
): Promise<string | null> {
	if (!opts.enabled) return null;
	const client = getClient();
	if (!client) return null;
	const model = opts.model || process.env.OPENAI_MODEL || "gpt-5-nano";
	try {
		const res = await client.responses.create({
			model,
			input: opts.prefix ? `${opts.prefix}\n${prompt}` : prompt,
			temperature: opts.temperature ?? 0.7,
			store: false,
		});
		const anyRes = res as unknown as { output_text?: string };
		return anyRes.output_text ?? null;
	} catch {
		return null;
	}
}

export async function generateOneLine(
	subject: string,
	opts: AIOptions = {},
	context?: string,
): Promise<string | null> {
	const prompt = `Write a concise one-line description for ${subject}.${
		context ? ` Context: ${context}` : ""
	}`;
	return generateText(prompt, opts);
}

export async function summarize(
	text: string,
	opts: AIOptions = {},
): Promise<string | null> {
	return generateText(`Summarize in one sentence:\n${text}`, opts);
}

/**
 * Ask the model to return ONLY JSON, then parse and validate with Zod.
 * Returns null when AI is disabled/unavailable or validation fails.
 */
export async function generateJSON<T>(
	prompt: string,
	schema: z.ZodType<T>,
	opts: AIOptions = {},
): Promise<T | null> {
	// Fast exit if AI disabled
	if (!opts.enabled) return null;
	const base =
		`You are generating structured data for an e-commerce CMS.\n` +
		`Respond with ONLY minified JSON. No code fences, comments, or prose.\n` +
		`Use double quotes for all keys and strings. Do not include trailing commas.\n`;
	const text = await generateText(
		`${base}\n${prompt}\nStrictly output JSON only.`,
		opts,
	);
	if (!text) return null;
	try {
		const parsed = JSON.parse(text);
		const res = schema.safeParse(parsed);
		if (!res.success) return null;
		return res.data;
	} catch {
		return null;
	}
}
