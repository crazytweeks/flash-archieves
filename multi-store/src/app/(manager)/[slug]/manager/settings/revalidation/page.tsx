import configPromise from "@payload-config";
import type { Metadata } from "next";
import { getPayload } from "payload";
import { RevalidationManager } from "./components/RevalidationManager";

export const metadata: Metadata = {
	title: "Cache Revalidation - Settings",
	description: "Manage cache revalidation for your tenant",
};

type PageProps = {
	params: Promise<{ slug: string }>;
};

/**
 * Server component that fetches tenant data and passes to client components
 */
const RevalidationPage = async ({ params }: PageProps) => {
	const { slug } = await params;
	const payload = await getPayload({ config: configPromise });

	// Get tenant data
	const tenant = await payload.find({
		collection: "tenants",
		where: {
			or: [{ domain: { equals: slug } }, { slug: { equals: slug } }],
		},
		limit: 1,
	});

	if (!tenant.docs[0]) {
		return (
			<div className="container mx-auto p-6">
				<div className="text-center text-red-500">
					<h1 className="text-2xl font-bold mb-2">Tenant Not Found</h1>
					<p>Unable to find tenant with identifier: {slug}</p>
				</div>
			</div>
		);
	}

	const tenantData = tenant.docs[0];

	// Get sample products for tag suggestions
	const { docs: products } = await payload.find({
		collection: "products",
		where: {
			tenant: { equals: tenantData.id },
		},
		limit: 10,
		select: {
			slug: true,
			name: true,
		},
	});

	// // Get categories for tag suggestions
	// const { docs: categories } = await payload.find({
	// 	collection: "categories",
	// 	limit: 20,
	// 	select: {
	// 		slug: true,
	// 		title: true,
	// 	},
	// });

	// // Get brands for tag suggestions
	// const { docs: brands } = await payload.find({
	// 	collection: "brands",
	// 	limit: 20,
	// 	select: {
	// 		slug: true,
	// 		title: true,
	// 	},
	// });

	return (
		<div className="container mx-auto p-6">
			<div className="mb-8">
				<h1 className="text-3xl font-bold text-foreground">
					Cache Revalidation
				</h1>
				<p className="text-muted-foreground mt-2">
					Manually trigger cache invalidation for specific content or pages
				</p>
			</div>

			<RevalidationManager
				tenantData={{
					id: tenantData.id,
					slug: tenantData.slug,
					domain: tenantData.domain,
					enableMultiHostRevalidation:
						tenantData.enableMultiHostRevalidation || false,
					connectedHosts: tenantData.connectedHosts || [],
				}}
				suggestions={{
					products: products.map((p) => ({ slug: p.slug, name: p.name ?? "" })),
					categories: [], // categories.map((c) => ({ slug: c.slug, title: c.title })),
					brands: [], // brands.map((b) => ({ slug: b.slug, title: b.title })),
				}}
			/>
		</div>
	);
};

export default RevalidationPage;
