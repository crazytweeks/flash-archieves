import { z } from "zod";
import { generateJSON } from "@/lib/ai";
import type { Location } from "@/payload-types";
import type { SeedContext, SeedResult } from "./types";
export async function seedInventory(
	ctx: SeedContext,
	out: SeedResult,
	counts: {
		warehouses?: number;
		locationsPerWarehouse?: number;
		vendors?: number;
	} = {},
) {
	const warehousesCount = counts.warehouses ?? 2;
	const locationsPerWarehouse = counts.locationsPerWarehouse ?? 2;
	const vendorsCount = counts.vendors ?? 2;

	const warehouseSchema = z.object({
		name: z.string().min(2),
		code: z.string().min(2).max(12),
	});
	const locationSchema = z.object({
		code: z.string().min(1).max(12),
		storeType: z.enum(["ready", "quarantine"]),
	});
	const vendorSchema = z.object({
		name: z.string().min(2),
		code: z.string().min(3).max(12),
		email: z.string().email().optional(),
	});

	// Warehouses
	out.warehouses = [];
	for (let i = 0; i < warehousesCount; i++) {
		const w = (await generateJSON(
			`Generate a warehouse with fields: name, code (short uppercase).`,
			warehouseSchema,
			ctx.ai,
		)) ?? {
			name: `Warehouse ${i + 1}`,
			code: `WH${String(i + 1).padStart(2, "0")}`,
		};
		const existing = await ctx.payload.find({
			collection: "warehouses",
			where: { code: { equals: w.code } },
			limit: 1,
			overrideAccess: true,
		});
		if (existing.docs?.[0]) out.warehouses.push(existing.docs[0].id as string);
		else {
			const res = await ctx.payload.create({
				collection: "warehouses",
				data: w,
				overrideAccess: true,
			});
			out.warehouses.push(res.id as string);
		}
	}

	// Locations (bins)
	out.locations = [];
	if (out.warehouses.length) {
		for (const wh of out.warehouses) {
			for (let i = 0; i < locationsPerWarehouse; i++) {
				const aiLoc = await generateJSON(
					`Generate a location with fields: code (like A1/B2...), storeType in [ready, quarantine].`,
					locationSchema,
					ctx.ai,
				);
				const loc: Pick<Location, "warehouse" | "code" | "storeType"> = {
					warehouse: wh,
					code: aiLoc?.code ?? `A${i + 1}`,
					storeType: aiLoc?.storeType ?? (i % 2 === 0 ? "ready" : "quarantine"),
				};
				const existing = await ctx.payload.find({
					collection: "locations",
					where: {
						and: [
							{ warehouse: { equals: loc.warehouse } },
							{ code: { equals: loc.code } },
						],
					},
					limit: 1,
					overrideAccess: true,
				});
				if (existing.docs?.[0])
					out.locations.push(existing.docs[0].id as string);
				else {
					const res = await ctx.payload.create({
						collection: "locations",
						data: loc,
						overrideAccess: true,
					});
					out.locations.push(res.id as string);
				}
			}
		}
	}

	// Vendors
	out.vendors = [];
	for (let i = 0; i < vendorsCount; i++) {
		const v = (await generateJSON(
			`Generate a vendor with fields: name, code (short uppercase), email.`,
			vendorSchema,
			ctx.ai,
		)) ?? {
			name: `Vendor ${i + 1}`,
			code: `VEN${String(i + 1).padStart(3, "0")}`,
			email: `vendor${i + 1}@example.com`,
		};
		const existing = await ctx.payload.find({
			collection: "vendors",
			where: { code: { equals: v.code } },
			limit: 1,
			overrideAccess: true,
		});
		if (existing.docs?.[0]) out.vendors.push(existing.docs[0].id as string);
		else {
			const res = await ctx.payload.create({
				collection: "vendors",
				data: v,
				overrideAccess: true,
			});
			out.vendors.push(res.id as string);
		}
	}
}
