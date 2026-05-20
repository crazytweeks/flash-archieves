import { z } from "zod";
import { formatSlug } from "@/fields/slug/formatSlug";
import { generateJSON, generateOneLine } from "@/lib/ai";
import type { SeedContext, SeedResult } from "./types";
export async function seedCatalog(
	ctx: SeedContext,
	out: SeedResult,
	counts: { brands?: number; categories?: number; tags?: number } = {},
) {
	const brandCount = counts.brands ?? 2;
	const categoryCount = counts.categories ?? 2;
	const tagCount = counts.tags ?? 2;

	const basicSchema = z.object({
		name: z.string().min(2).max(100),
		slug: z.string().min(2).max(120),
		description: z.string().optional().default(""),
	});

	// Brands
	out.brands = [];
	for (let i = 0; i < brandCount; i++) {
		const prompt = `Generate a brand JSON with fields: name, slug (kebab-case), description (<=100 chars).`;
		const ai = await generateJSON(prompt, basicSchema, ctx.ai);
		const b = ai ?? {
			name: `Brand ${i + 1}`,
			slug: formatSlug(`Brand ${i + 1}`),
			description:
				(await generateOneLine(`Brand ${i + 1}`, ctx.ai)) ||
				"Quality you can trust",
		};
		// Try find by slug (unique across collection), then by slug+tenant
		let existing = await ctx.payload.find({
			collection: "item-brands",
			where: { slug: { equals: b.slug } },
			limit: 1,
			overrideAccess: true,
			context: { disableSearchSync: true },
		});
		if (!existing.docs?.[0]) {
			existing = await ctx.payload.find({
				collection: "item-brands",
				where: {
					and: [
						{ slug: { equals: b.slug } },
						{ tenant: { equals: ctx.tenantId ?? "" } },
					],
				},
				limit: 1,
				overrideAccess: true,
				context: { disableSearchSync: true },
			});
		}
		if (existing.docs?.[0]) out.brands.push(existing.docs[0].id as string);
		else {
			const data = { ...b, tenant: ctx.tenantId };
			try {
				const res = await ctx.payload.create({
					collection: "item-brands",
					data: data,
					overrideAccess: true,
					context: { disableSearchSync: true },
				});
				out.brands.push(res.id as string);
			} catch {
				// Likely unique slug conflict; re-fetch by slug
				const retry = await ctx.payload.find({
					collection: "item-brands",
					where: { slug: { equals: b.slug } },
					limit: 1,
					overrideAccess: true,
					context: { disableSearchSync: true },
				});
				if (retry.docs?.[0]) out.brands.push(retry.docs[0].id as string);
			}
		}
	}

	// Categories
	out.categories = [];
	for (let i = 0; i < categoryCount; i++) {
		const prompt = `Generate a category JSON with fields: name, slug (kebab-case), description (<=100 chars).`;
		const ai = await generateJSON(prompt, basicSchema, ctx.ai);
		const c = ai ?? {
			name: `Category ${i + 1}`,
			slug: formatSlug(`Category ${i + 1}`),
			description:
				(await generateOneLine(`Category ${i + 1}`, ctx.ai)) ||
				"A useful category",
		};
		let existing = await ctx.payload.find({
			collection: "item-categories",
			where: { slug: { equals: c.slug } },
			limit: 1,
			overrideAccess: true,
			context: { disableSearchSync: true },
		});
		if (!existing.docs?.[0]) {
			existing = await ctx.payload.find({
				collection: "item-categories",
				where: {
					and: [
						{ slug: { equals: c.slug } },
						{ tenant: { equals: ctx.tenantId ?? "" } },
					],
				},
				limit: 1,
				overrideAccess: true,
				context: { disableSearchSync: true },
			});
		}
		if (existing.docs?.[0]) out.categories.push(existing.docs[0].id as string);
		else {
			try {
				const res = await ctx.payload.create({
					collection: "item-categories",
					data: { ...c, tenant: ctx.tenantId },
					overrideAccess: true,
					context: { disableSearchSync: true },
				});
				out.categories.push(res.id as string);
			} catch {
				const retry = await ctx.payload.find({
					collection: "item-categories",
					where: { slug: { equals: c.slug } },
					limit: 1,
					overrideAccess: true,
					context: { disableSearchSync: true },
				});
				if (retry.docs?.[0]) out.categories.push(retry.docs[0].id as string);
			}
		}
	}

	// Tags
	out.tags = [];
	for (let i = 0; i < tagCount; i++) {
		const prompt = `Generate a product tag JSON with fields: name, slug (kebab-case), description (<=100 chars). Prefer short names.`;
		const ai = await generateJSON(prompt, basicSchema, ctx.ai);
		const t = ai ?? {
			name: `tag-${i + 1}`,
			slug: formatSlug(`tag-${i + 1}`),
			description:
				(await generateOneLine(`tag-${i + 1}`, ctx.ai)) ||
				"Generic product tag",
		};
		let existing = await ctx.payload.find({
			collection: "tags",
			where: { slug: { equals: t.slug } },
			limit: 1,
			overrideAccess: true,
			context: { disableSearchSync: true },
		});
		if (!existing.docs?.[0]) {
			existing = await ctx.payload.find({
				collection: "tags",
				where: {
					and: [
						{ slug: { equals: t.slug } },
						{ tenant: { equals: ctx.tenantId ?? "" } },
					],
				},
				limit: 1,
				overrideAccess: true,
				context: { disableSearchSync: true },
			});
		}
		if (existing.docs?.[0]) out.tags.push(existing.docs[0].id as string);
		else {
			try {
				const res = await ctx.payload.create({
					collection: "tags",
					data: { ...t, tenant: ctx.tenantId },
					overrideAccess: true,
					context: { disableSearchSync: true },
				});
				out.tags.push(res.id as string);
			} catch {
				const retry = await ctx.payload.find({
					collection: "tags",
					where: { slug: { equals: t.slug } },
					limit: 1,
					overrideAccess: true,
					context: { disableSearchSync: true },
				});
				if (retry.docs?.[0]) out.tags.push(retry.docs[0].id as string);
			}
		}
	}
}
