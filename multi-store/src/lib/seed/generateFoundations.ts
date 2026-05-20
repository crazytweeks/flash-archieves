import type { UnitsOfMeasure } from "@/payload-types";
import type { SeedContext, SeedResult } from "./types";

export async function seedFoundations(ctx: SeedContext, out: SeedResult) {
	// Units of Measure
	const uoms: Array<
		Omit<
			UnitsOfMeasure,
			"id" | "createdAt" | "updatedAt" | "deletedAt" | "sizes"
		>
	> = [
		{
			name: "Pieces",
			code: "PCS",
			isBase: true,
			conversionToBase: 1,
			unitType: "qty" as const,
		},
		{
			name: "Kilograms",
			code: "KG",
			isBase: true,
			conversionToBase: 1,
			unitType: "weight" as const,
		},
		{
			name: "Grams",
			code: "GM",
			isBase: false,
			conversionToBase: 0.001,
			unitType: "weight" as const,
		},
	];
	out.uoms = [];
	for (const u of uoms) {
		const existing = await ctx.payload.find({
			collection: "units-of-measure",
			where: { code: { equals: u.code } },
			limit: 1,
			overrideAccess: true,
		});
		if (existing.docs?.[0]) {
			out.uoms.push(existing.docs[0].id as string);
		} else {
			const res = await ctx.payload.create({
				collection: "units-of-measure",
				data: u,
				overrideAccess: true,
			});
			out.uoms.push(res.id as string);
		}
	}

	// Tax Rates
	out.taxRates = [];
	for (const t of [
		{ name: "Standard GST", rate: 18, region: "IN" },
		{ name: "Reduced GST", rate: 5, region: "IN" },
	]) {
		const existing = await ctx.payload.find({
			collection: "tax-rates",
			where: {
				and: [{ name: { equals: t.name } }, { region: { equals: t.region } }],
			},
			limit: 1,
			overrideAccess: true,
		});
		if (existing.docs?.[0]) {
			out.taxRates.push(existing.docs[0].id as string);
		} else {
			const res = await ctx.payload.create({
				collection: "tax-rates",
				data: t,
				overrideAccess: true,
			});
			out.taxRates.push(res.id as string);
		}
	}
}
