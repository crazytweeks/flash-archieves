import { getPayload } from "payload";
import { seedCatalog } from "./generateCatalog";
import { seedFoundations } from "./generateFoundations";
import { seedInventory } from "./generateInventory";
import { seedItems } from "./generateItems";
import { seedPages } from "./generatePages";
import { seedProducts } from "./generateProducts";
import { seedTenant } from "./generateTenant";
import type { SeedContext, SeedResult } from "./types";

// Export country seeder utilities
export {
	type FlagURLOptions,
	generateFlagURL,
	mapCountryToPayload,
	type SeedCountriesOptions,
	seedCountries,
	seedCountriesWithCustomFlags,
	seedSpecificCountries,
} from "./seedCountries";

export async function runSeed() {
	// Disable heavy plugins during seed
	if (!process.env.SEEDING) process.env.SEEDING = "1";
	const payloadConfig = (await import("@/payload.config")).default;
	const payload = await getPayload({ config: payloadConfig });

	const out: SeedResult = {};
	const ctx: SeedContext = {
		payload,
		// Enable AI by setting OPENAI_API_KEY; you can also force enable with AI_ENABLED=1
		ai: {
			enabled: process.env.AI_ENABLED === "1" && !!process.env.OPENAI_API_KEY,
			model: process.env.OPENAI_MODEL || undefined,
			prefix: process.env.AI_PREFIX || "seed-v1",
			temperature: process.env.AI_TEMPERATURE
				? Number(process.env.AI_TEMPERATURE)
				: 0.7,
		},
	};

	// Order matters for relations
	try {
		console.log("[seed] tenant…");
		await seedTenant(ctx, out);
		console.log("[seed] foundations…");
		await seedFoundations(ctx, out);
		console.log("[seed] catalog (brands=3, categories=3, tags=4)…");
		// You can tune counts here or from env in the future
		await seedCatalog(ctx, out, { brands: 3, categories: 3, tags: 4 });
		console.log(
			"[seed] inventory (warehouses=2, locationsPerWarehouse=2, vendors=3)…",
		);
		await seedInventory(ctx, out, {
			warehouses: 2,
			locationsPerWarehouse: 2,
			vendors: 3,
		});
		console.log("[seed] items (count=6)…");
		await seedItems(ctx, out, 6);
		console.log("[seed] products (count=8)…");
		await seedProducts(ctx, out, 8);
		console.log("[seed] pages (count=2)…");
		await seedPages(ctx, out, 2);
	} catch (err) {
		// Add a friendly wrapper so exit code 1 shows which step failed
		console.error("[seed] failed in step:", err);
		throw err;
	}

	return out;
}

// ESM-friendly direct run: only execute when invoked directly
const invokedPath =
	typeof process !== "undefined" ? (process.argv[1] ?? "") : "";
if (invokedPath.endsWith("index.ts") || invokedPath.endsWith("index.js")) {
	try {
		const r = await runSeed();
		// eslint-disable-next-line no-console
		console.log("Seed complete:", r);
		process.exit(0);
	} catch (e) {
		// eslint-disable-next-line no-console
		console.error(e);
		process.exit(1);
	}
}
