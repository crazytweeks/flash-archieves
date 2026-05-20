import { z } from "zod";
import { generateJSON, generateOneLine } from "@/lib/ai";
import type { SeedContext, SeedResult } from "./types";

export async function seedItems(ctx: SeedContext, out: SeedResult, count = 2) {
	// Assumes foundations + catalog seeded (uoms, brands, categories, tags)
	const [pcsUom] = await ctx.payload
		.find({
			collection: "units-of-measure",
			where: { code: { equals: "PCS" } },
		})
		.then((r) => r.docs);
	const [brandId] = out.brands ?? [];
	const [catId] = out.categories ?? [];
	const [tagId] = out.tags ?? [];

	out.items = [];
	const suffix = (ctx.tenantId ?? "").slice(-4);
	const withSuffix = (sku: string) => (suffix ? `${sku}-${suffix}` : sku);

	const itemSchema = z.object({
		name: z.string().min(2).max(200),
		sku: z.string().min(3).max(32),
		description: z.string().optional().default(""),
		specifications: z
			.array(z.object({ name: z.string(), value: z.string() }))
			.optional()
			.default([]),
	});

	for (let i = 0; i < count; i++) {
		const ai = await generateJSON(
			`Generate an item JSON with fields: name, sku (short uppercase+digits), description (<=120 chars). Include 2-3 specifications with name and value.`,
			itemSchema,
			ctx.ai,
		);
		const fallbackName = `Sample Item ${i + 1}`;
		const fallbackSku = withSuffix(`ITM${String(i + 1).padStart(4, "0")}`);
		const item = {
			name: ai?.name ?? fallbackName,
			sku: withSuffix(ai?.sku ?? fallbackSku),
			itemType: "product" as const,
			description:
				ai?.description ??
				((await generateOneLine(fallbackName, ctx.ai)) ||
					"A sample catalog item."),
			brand: brandId,
			category: catId,
			tags: [tagId].filter(Boolean),
			uom: pcsUom?.id,
			specifications: ai?.specifications ?? [],
			isActive: true,
		};
		const existing = await ctx.payload.find({
			collection: "items",
			where: {
				sku: { equals: item.sku },
			},
			limit: 1,
			overrideAccess: true,
			context: { disableSearchSync: true },
		});
		if (existing.docs?.[0]) out.items.push(existing.docs[0].id as string);
		else {
			const res = await ctx.payload.create({
				collection: "items",
				data: { ...item, tenant: ctx.tenantId },
				overrideAccess: true,
				context: { disableSearchSync: true },
			});
			out.items.push(res.id as string);
		}
	}
}
