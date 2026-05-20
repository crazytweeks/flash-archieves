import type { SeedContext, SeedResult } from "./types";

export async function seedTenant(ctx: SeedContext, out: SeedResult) {
	const slug = process.env.SEED_TENANT_SLUG ?? "seed";
	const name = process.env.SEED_TENANT_NAME ?? "Seed Tenant";
	const siteName = process.env.SEED_TENANT_SITENAME ?? "Seed Store";

	const found = await ctx.payload.find({
		collection: "tenants",
		where: { slug: { equals: slug } },
		limit: 1,
		overrideAccess: true,
		context: { disableSearchSync: true },
	});

	let id: string;
	if (found.docs?.[0]) {
		id = found.docs[0].id as string;
	} else {
		const res = await ctx.payload.create({
			collection: "tenants",
			data: {
				admin: {
					adminEmail:
						process.env.SEED_TENANT_ADMIN_EMAIL || "admin@flash-cms.online",
				},
				name,
				slug,
				siteName,
				allowPublicRead: true,
				isActive: true,
				header: {
					design: "modern",
				},
				footer: {
					design: "simple",
				},
				appearance: {
					theme: "bubblegum",
				},
				domain: "seed.localhost",
				siteDescription: "Seed tenant for multi-store example",
				paymentSettings: {
					defaultCurrency: "INR",
					autoCapture: true,
					captureDelay: 0,
					enableCOD: false,
				},
				// Add payment gateways configuration

				razorpayPayment: {
					enabled: false,
					keyId: "",
					keySecret: "",
					webhookSecret: "",
					status: "inactive",
				},

				// seo: {
				// 	description: "Seed tenant for multi-store example",
				// 	title: "Seed Tenant",
				// 	noindex: true,
				// 	nofollow: true,
				// },
			},
			overrideAccess: true,
			context: { disableSearchSync: true, disableRevalidate: true },
		});
		id = res.id as string;
	}

	// Mutate context to include tenantId for downstream seeding
	// eslint-disable-next-line no-param-reassign
	ctx.tenantId = id;
	out.tenants = [id];
}
