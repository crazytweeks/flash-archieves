import type { Payload } from "payload";

const onPayloadInit = async (payload: Payload) => {
	const tenants = await payload.find({
		collection: "tenants",
		limit: 1,
	});

	if (!tenants.totalDocs) {
		const newTenant = await payload.create({
			collection: "tenants",
			data: {
				name: "Default Tenant",
				slug: "localhost",
				footer: {
					design: "simple",
				},
				header: {
					design: "simple",
				},
				paymentSettings: {
					defaultCurrency: "INR",
				},
				siteName: "Default Tenant",
				domain: "default.flash-cms.online",
				siteDescription: "This is the default tenant created automatically.",
				addonDomains: [],
				allowPublicRead: true,
				appearance: {
					theme: "cyberpunk-dark",
				},
				connectedHosts: [],
				enableMultiHostRevalidation: false,
				isActive: true,
				admin: {
					adminEmail: "admin@flash-cms.online",
				},
			},
			overrideAccess: true,
		});

		console.log("Created default tenant:", newTenant);
	}
};

export { onPayloadInit };
