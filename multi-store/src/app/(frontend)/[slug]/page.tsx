import configPromise from "@payload-config";
import { getPayload } from "payload";
import { extractObject } from "@/utils/extractObject";

export async function generateStaticParams() {
	try {
		const payload = await getPayload({ config: configPromise });
		const pages = await payload.find({
			collection: "pages",
			draft: false,
			limit: 1000,
			overrideAccess: true,
			pagination: false,
			select: {
				slug: true,
				tenant: true,
			},
			depth: 2,
		});

		const domainRoutes = pages.docs?.map(({ slug, tenant }) => {
			return {
				page: slug || "home",
				slug: extractObject(tenant)?.domain || "default",
			};
		});

		const slugRoutes = pages.docs?.map(({ slug, tenant }) => {
			return {
				page: slug || "home",
				slug: extractObject(tenant)?.slug || "default",
			};
		});

		const params = [...domainRoutes, ...slugRoutes].filter(
			(route) => route.page !== "home" && route.slug !== "default",
		);

		return params;
	} catch (error) {
		console.error(error);
		return [];
	}
}

const TenantHome = () => {
	return <div>TenantHome</div>;
};

export default TenantHome;
