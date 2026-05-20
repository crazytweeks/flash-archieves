/**
 * Country Collection Seeder
 * Seeds countries collection from JSON file with Zod validation
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Payload } from "payload";
import { z } from "zod";

// Zod schema for country JSON data
const CountryJSONSchema = z.object({
	name: z.string(),
	code: z.string().length(2),
	capital: z.string().optional(),
	region: z
		.enum([
			"AF",
			"AM",
			"AS",
			"EU",
			"OC",
			"PO",
			"AN",
			"OT",
			"NA",
			"SA",
			"Americas",
		])
		.optional(),
	currency: z
		.object({
			code: z.string().optional().nullable(),
			name: z.string().optional().nullable(),
			symbol: z.string().optional().nullable(),
		})
		.optional(),
	language: z
		.object({
			code: z.string().optional(),
			name: z.string().optional(),
		})
		.optional(),
	flag: z.string().optional(),
	dialling_code: z.string().optional(),
	isoCode: z.string().optional(),
});

// Zod schema for Payload country collection
// Note: Only includes valid Payload enum values (NA, SA, Americas mapped to AM)
const PayloadCountrySchema = z.object({
	name: z.string(),
	code: z.string().length(2),
	capital: z.string().optional().nullable(),
	region: z
		.enum(["AF", "AM", "AS", "EU", "OC", "PO", "AN", "OT"])
		.optional()
		.nullable(),
	currency: z
		.object({
			name: z.string().optional().nullable(),
			symbol: z.string().optional().nullable(),
			code: z.string().optional().nullable(),
		})
		.optional(),
	language: z
		.object({
			code: z.string().optional().nullable(),
			name: z.string().optional().nullable(),
		})
		.optional(),
	flag: z.string().optional().nullable(),
	phoneCode: z.string().optional().nullable(),
	isoCode: z.string().optional().nullable(),
	shoppingAllowed: z.boolean().default(true),
});

type CountryJSON = z.infer<typeof CountryJSONSchema>;
type PayloadCountry = z.infer<typeof PayloadCountrySchema>;

/**
 * Flag URL generation options
 */
export interface FlagURLOptions {
	/** Flag API style: 'flat' or 'shiny' */
	style: "flat" | "shiny";
	/** Image size: 16, 24, 32, 48, 64 */
	size: 16 | 24 | 32 | 48 | 64;
	/** Base URL for flags API */
	baseURL?: string;
}

/**
 * Default flag URL generator using flagsapi.com
 * @param countryCode ISO 3166-1 alpha-2 country code
 * @param options Flag generation options
 * @returns URL to flag image
 */
export function generateFlagURL(
	countryCode: string,
	options: FlagURLOptions = { style: "flat", size: 64 },
): string {
	const { style, size, baseURL = "https://flagsapi.com" } = options;
	return `${baseURL}/${countryCode.toUpperCase()}/${style}/${size}.png`;
}

/**
 * Map region codes from JSON to Payload-compatible format
 * NA (North America) -> AM (Americas)
 * SA (South America) -> AM (Americas)
 * Americas -> AM
 */
function mapRegion(
	region?: string,
): "AF" | "AM" | "AS" | "EU" | "OC" | "PO" | "AN" | "OT" | null {
	if (!region) return null;

	// Map Americas variants to AM
	if (region === "NA" || region === "SA" || region === "Americas") {
		return "AM";
	}

	// Return as-is if it's already a valid Payload region code
	if (["AF", "AM", "AS", "EU", "OC", "PO", "AN", "OT"].includes(region)) {
		return region as "AF" | "AM" | "AS" | "EU" | "OC" | "PO" | "AN" | "OT";
	}

	return null;
}

/**
 * Map JSON country data to Payload collection format
 * @param jsonCountry Country data from JSON file
 * @param generateFlagFn Custom flag URL generator (optional)
 * @returns Payload-compatible country data
 */
export function mapCountryToPayload(
	jsonCountry: CountryJSON,
	generateFlagFn?: (code: string) => string,
): PayloadCountry {
	// Generate flag URL using custom function or default
	const flagURL = generateFlagFn
		? generateFlagFn(jsonCountry.code)
		: generateFlagURL(jsonCountry.code);

	return {
		name: jsonCountry.name,
		code: jsonCountry.code,
		capital: jsonCountry.capital || null,
		region: mapRegion(jsonCountry.region),
		currency: jsonCountry.currency
			? {
					name: jsonCountry.currency.name || null,
					symbol: jsonCountry.currency.symbol || null,
					code: jsonCountry.currency.code || null,
				}
			: undefined,
		language: jsonCountry.language
			? {
					code: jsonCountry.language.code || null,
					name: jsonCountry.language.name || null,
				}
			: undefined,
		flag: flagURL,
		phoneCode: jsonCountry.dialling_code || null,
		isoCode: jsonCountry.isoCode || null,
		shoppingAllowed: true, // Default to allowing shopping
	};
}

/**
 * Seed options
 */
export interface SeedCountriesOptions {
	/** Custom flag URL generator */
	generateFlagURL?: (code: string) => string;
	/** Skip validation (not recommended) */
	skipValidation?: boolean;
	/** Batch size for bulk inserts */
	batchSize?: number;
	/** Clear existing countries before seeding */
	clearExisting?: boolean;
	/** Specific country codes to seed (if not provided, seeds all) */
	countryCodes?: string[];
}

/**
 * Seed countries collection from JSON file
 * @param payload Payload CMS instance
 * @param options Seed options
 * @returns Summary of seed operation
 */
export async function seedCountries(
	payload: Payload,
	options: SeedCountriesOptions = {},
): Promise<{
	success: boolean;
	imported: number;
	failed: number;
	errors: Array<{ country: string; error: string }>;
}> {
	const {
		generateFlagURL: customFlagGenerator,
		skipValidation = false,
		batchSize = 50,
		clearExisting = false,
		countryCodes,
	} = options;

	console.log("🌍 Starting country seed...");

	const errors: Array<{ country: string; error: string }> = [];
	let imported = 0;
	let failed = 0;

	try {
		// Load countries data from JSON file
		const countriesFilePath = join(
			process.cwd(),
			"../",
			"../",
			"resources",
			"countries.json",
		);
		const countriesData = JSON.parse(
			readFileSync(countriesFilePath, "utf-8"),
		) as CountryJSON[];

		console.log(`📚 Loaded ${countriesData.length} countries from JSON`);

		// Clear existing countries if requested
		if (clearExisting) {
			console.log("🗑️  Clearing existing countries...");
			const existing = await payload.find({
				collection: "countries",
				limit: 1000,
			});

			for (const country of existing.docs) {
				await payload.delete({
					collection: "countries",
					id: country.id,
				});
			}
			console.log(`✅ Cleared ${existing.docs.length} existing countries`);
		}

		// Filter countries if specific codes provided
		let countriesToSeed = countriesData;
		if (countryCodes && countryCodes.length > 0) {
			countriesToSeed = countriesData.filter((c: CountryJSON) =>
				countryCodes.includes(c.code),
			);
			console.log(
				`📋 Filtering to ${countriesToSeed.length} specific countries`,
			);
		}

		console.log(`📦 Processing ${countriesToSeed.length} countries...`);

		// Process in batches
		for (let i = 0; i < countriesToSeed.length; i += batchSize) {
			const batch = countriesToSeed.slice(i, i + batchSize);

			for (const jsonCountry of batch) {
				try {
					// Validate JSON data
					if (!skipValidation) {
						CountryJSONSchema.parse(jsonCountry);
					}

					// Check if country already exists
					const existing = await payload.find({
						collection: "countries",
						where: {
							code: {
								equals: jsonCountry.code,
							},
						},
						limit: 1,
					});

					if (existing.docs.length > 0) {
						console.log(`⏭️  Skipping ${jsonCountry.name} (already exists)`);
						continue;
					}

					// Map to Payload format
					const payloadCountry = mapCountryToPayload(
						jsonCountry,
						customFlagGenerator,
					);

					// Validate Payload data
					if (!skipValidation) {
						PayloadCountrySchema.parse(payloadCountry);
					}

					// Create in database
					await payload.create({
						collection: "countries",
						data: payloadCountry,
					});

					imported++;
					console.log(`✅ Imported: ${jsonCountry.name} (${jsonCountry.code})`);
				} catch (error) {
					failed++;
					const errorMessage =
						error instanceof Error ? error.message : String(error);
					errors.push({
						country: jsonCountry.name,
						error: errorMessage,
					});
					console.error(
						`❌ Failed to import ${jsonCountry.name}:`,
						errorMessage,
					);
				}
			}

			// Progress update
			console.log(
				`📊 Progress: ${Math.min(i + batchSize, countriesToSeed.length)}/${countriesToSeed.length}`,
			);
		}

		console.log("\n🎉 Country seed completed!");
		console.log(`✅ Successfully imported: ${imported}`);
		console.log(`❌ Failed: ${failed}`);

		if (errors.length > 0) {
			console.log("\n⚠️  Errors:");
			errors.forEach(({ country, error }) => {
				console.log(`  - ${country}: ${error}`);
			});
		}

		return {
			success: failed === 0,
			imported,
			failed,
			errors,
		};
	} catch (error) {
		console.error("💥 Fatal error during seed:", error);
		return {
			success: false,
			imported,
			failed,
			errors: [
				{
					country: "FATAL",
					error: error instanceof Error ? error.message : String(error),
				},
			],
		};
	}
}

/**
 * Example usage with custom flag generator
 */
export async function seedCountriesWithCustomFlags(
	payload: Payload,
	style: "flat" | "shiny" = "flat",
	size: 16 | 24 | 32 | 48 | 64 = 64,
): Promise<void> {
	await seedCountries(payload, {
		generateFlagURL: (code) => generateFlagURL(code, { style, size }),
		clearExisting: false,
		batchSize: 50,
	});
}

/**
 * Example: Seed only specific countries
 */
export async function seedSpecificCountries(
	payload: Payload,
	countryCodes: string[],
): Promise<void> {
	await seedCountries(payload, {
		countryCodes,
		generateFlagURL: (code) =>
			generateFlagURL(code, { style: "shiny", size: 64 }),
	});
}
