import type { Payload } from "payload";
import type { AIOptions } from "@/lib/ai";

export type SeedContext = {
	payload: Payload;
	tenantId?: string; // set after seeding tenant, used for multi-tenant scoping
	ai?: AIOptions; // optional AI configuration to generate content
};

export type SeedResult = {
	tenants?: string[];
	media?: string[];
	uoms?: string[];
	taxRates?: string[];
	brands?: string[];
	categories?: string[];
	tags?: string[];
	warehouses?: string[];
	locations?: string[];
	vendors?: string[];
	items?: string[];
	products?: string[];
	pages?: string[];
};
