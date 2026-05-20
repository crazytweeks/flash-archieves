import { z } from "zod";
import { generateJSON, generateText } from "@/lib/ai";
import { lexicalFromText } from "./richtext";
import type { SeedContext, SeedResult } from "./types";

export async function seedPages(ctx: SeedContext, out: SeedResult, count = 1) {
	out.pages = [];
	// Minimal content: a Content block with one column having richText
	const existing = await ctx.payload.find({
		collection: "pages",
		where: {
			and: [
				{ slug: { equals: "home" } },
				{ tenant: { equals: ctx.tenantId ?? "" } },
			],
		},
		limit: 1,
		overrideAccess: true,
		context: { disableSearchSync: true },
	});
	const home =
		existing.docs?.[0] ??
		(await ctx.payload.create({
			collection: "pages",
			data: {
				tenant: ctx.tenantId,
				title: "Home",
				hero: {
					type: "none",
				},
				content: {
					layout: [
						{
							blockType: "content",
							columns: [
								{
									richText: lexicalFromText(
										(await generateText(
											"Write a short friendly welcome paragraph for an online multi-store demo shop.",
											ctx.ai,
										)) || "Welcome to Multi-Store demo.",
									),
									enableProse: true,
								},
							],
						},
					],
				},
				meta: { title: "Home" },
				slug: "home",
				_status: "published",
			},
			overrideAccess: true,
			context: { disableRevalidate: true, disableSearchSync: true },
		}));
	out.pages.push(home.id as string);

	// Additional simple pages if requested
	if (count > 1) {
		const pageSchema = z.object({
			title: z.string().min(2),
			slug: z.string().min(2),
			content: z.string().min(10),
		});
		for (let i = 1; i < count; i++) {
			const ai = await generateJSON(
				`Generate a simple page JSON with fields: title, slug (kebab-case), content (one paragraph 3-4 sentences).`,
				pageSchema,
				ctx.ai,
			);
			const title = ai?.title ?? `Page ${i + 1}`;
			const slug = ai?.slug ?? `page-${i + 1}`;
			const contentText =
				ai?.content ??
				(await generateText(`Write a short paragraph for ${title}.`, ctx.ai)) ??
				title;
			const existingPage = await ctx.payload.find({
				collection: "pages",
				where: {
					and: [
						{ slug: { equals: slug } },
						{ tenant: { equals: ctx.tenantId ?? "" } },
					],
				},
				limit: 1,
				overrideAccess: true,
				context: { disableSearchSync: true },
			});
			if (existingPage.docs?.[0]) {
				out.pages.push(existingPage.docs[0].id as string);
				continue;
			}
			try {
				const res = await ctx.payload.create({
					collection: "pages",
					data: {
						tenant: ctx.tenantId,
						title,
						hero: { type: "none" },
						content: {
							layout: [
								{
									blockType: "content",
									columns: [
										{
											richText: lexicalFromText(contentText),
											enableProse: true,
										},
									],
								},
							],
						},
						meta: { title },
						slug,
						_status: "published",
					},
					overrideAccess: true,
					context: { disableRevalidate: true, disableSearchSync: true },
				});
				out.pages.push(res.id as string);
			} catch {}
		}
	}
}
