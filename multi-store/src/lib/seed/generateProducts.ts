import { z } from "zod";
import { generateJSON, generateOneLine, generateText } from "@/lib/ai";
import { createTinyMedia } from "./media";
import { lexicalFromText } from "./richtext";
import type { SeedContext, SeedResult } from "./types";

export async function seedProducts(
	ctx: SeedContext,
	out: SeedResult,
	count = 2,
) {
	const items = out.items ?? [];
	const tags = out.tags ?? [];

	out.products = [];

	// Schema the AI must follow for a product (relations handled separately)
	const AIProductSchema = z.object({
		name: z.string().min(2).max(200),
		slug: z.string().min(2).max(200),
		description: z.string().optional().default(""),
		longDescription: z.string().optional().default(""),
		pricing: z.object({
			price: z.number().int().nonnegative(),
			currency: z.enum(["INR", "USD", "EUR"]).default("INR"),
			salePrice: z.number().int().nonnegative().optional(),
			costPrice: z.number().int().nonnegative().optional(),
		}),
		inventory: z.object({
			manageStock: z.boolean().default(true),
			stockQuantity: z.number().int().nonnegative().default(0),
			lowStockThreshold: z.number().int().nonnegative().default(5),
			stockStatus: z
				.enum(["in-stock", "out-of-stock", "backorder"])
				.default("in-stock"),
		}),
		seo: z
			.object({
				title: z.string().optional(),
				description: z.string().optional(),
			})
			.optional()
			.default({}),
		isFeatured: z.boolean().optional().default(false),
		isDigital: z.boolean().optional().default(false),
		status: z.enum(["draft", "published", "archived"]).default("published"),
	});

	for (let i = 0; i < count; i++) {
		const defaultCurrency = "INR" as const;
		const aiPrompt =
			`Generate a random, plausible e-commerce product JSON object.\n` +
			`Requirements: name (2-200 chars), slug (kebab-case ascii), description (<=140 chars), longDescription (2-3 sentences),\n` +
			`pricing: { price integer >= 100, currency in [INR, USD, EUR], optional salePrice and costPrice (integers >= 0) },\n` +
			`inventory: { manageStock boolean, stockQuantity int >=0, lowStockThreshold int >=0, stockStatus in [in-stock, out-of-stock, backorder] },\n` +
			`status in [draft, published, archived], isFeatured boolean, isDigital boolean,\n` +
			`seo: { title optional, description optional }.\n` +
			`Default currency: ${defaultCurrency}. Ensure JSON is minified.`;
		const ai = await generateJSON(aiPrompt, AIProductSchema, ctx.ai);

		// Fallbacks if AI is disabled/unavailable
		const fallbackName = `Sample Product ${i + 1}`;
		const fallbackSlug = `sample-product-${i + 1}`;
		const fallbackDesc =
			(await generateOneLine(fallbackName, ctx.ai)) ||
			"A reliable, well-made product.";
		const fallbackLong =
			(await generateText(
				`Write a 2-3 sentence product blurb for ${fallbackName}.`,
				ctx.ai,
			)) ||
			`${fallbackName} is designed for everyday use with dependable quality and value.`;

		const relatedItem = items.length ? items[i % items.length] : undefined;
		if (!relatedItem) continue; // No items available; skip products

		const media = [
			await createTinyMedia(ctx.payload, {
				alt: (ai?.name || fallbackName).toLowerCase(),
				tenant: ctx.tenantId,
			}),
		];

		const p = {
			name: ai?.name ?? fallbackName,
			slug: ai?.slug ?? fallbackSlug,
			description: ai?.description ?? fallbackDesc,
			longDescription: lexicalFromText(ai?.longDescription ?? fallbackLong),
			item: relatedItem,
			pricing: ai?.pricing ?? {
				price: 1000 + i * 500,
				currency: defaultCurrency,
			},
			inventory: ai?.inventory ?? {
				manageStock: true,
				stockQuantity: 10 + i * 5,
				lowStockThreshold: 5,
				stockStatus: "in-stock" as const,
			},
			media,
			tags,
			status: ai?.status ?? "published",
			isFeatured: ai?.isFeatured ?? i === 0,
			isDigital: ai?.isDigital ?? false,
			seo: ai?.seo ?? {},
		} as const;

		// Idempotent find by slug scoped to tenant first, then global fallback
		let existing = await ctx.payload.find({
			collection: "products",
			where: {
				and: [
					{ slug: { equals: p.slug } },
					{ tenant: { equals: ctx.tenantId ?? "" } },
				],
			},
			limit: 1,
			overrideAccess: true,
			context: { disableSearchSync: true },
		});
		if (!existing.docs?.[0]) {
			existing = await ctx.payload.find({
				collection: "products",
				where: { slug: { equals: p.slug } },
				limit: 1,
				overrideAccess: true,
				context: { disableSearchSync: true },
			});
		}
		if (existing.docs?.[0]) {
			out.products.push(existing.docs[0].id as string);
			continue;
		}

		try {
			const res = await ctx.payload.create({
				collection: "products",
				data: { ...p, tenant: ctx.tenantId },
				overrideAccess: true,
				context: { disableSearchSync: true },
			});
			out.products.push(res.id as string);
		} catch {
			const retry = await ctx.payload.find({
				collection: "products",
				where: {
					and: [
						{ slug: { equals: p.slug } },
						{ tenant: { equals: ctx.tenantId ?? "" } },
					],
				},
				limit: 1,
				overrideAccess: true,
				context: { disableSearchSync: true },
			});
			if (retry.docs?.[0]) out.products.push(retry.docs[0].id as string);
		}
	}
}
