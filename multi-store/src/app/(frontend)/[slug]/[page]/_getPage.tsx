import { getPayload } from "payload";
import { cache } from "react";
import payloadConfig from "@/payload.config";

const removeProtocolAndDomain = (url: string) => {
	const withoutProtocol = url.replace(/^https?:\/\//, "");
	const [domain] = withoutProtocol.split("/");
	return domain;
};

const getPageByTenantAndSlug = async (
	tenant: string,
	slug: string,

	{ meta, draft }: { meta?: boolean; draft?: boolean } = {
		meta: false,
		draft: false,
	},
) => {
	const tenantSearch = removeProtocolAndDomain(tenant);

	try {
		const payload = await getPayload({ config: payloadConfig });

		const pages = await payload.find({
			collection: "pages",
			draft,
			where: {
				and: [
					{
						slug: {
							equals: slug,
						},
					},
					{
						"tenant.isActive": {
							equals: true,
						},
					},
				],
				or: [
					{
						"tenant.domain": {
							equals: tenantSearch,
						},
					},
					{
						"tenant.slug": {
							equals: tenantSearch,
						},
					},
					{
						"tenant.slug": {
							equals: tenant.replace(/\./g, ""),
						},
					},
				],
			},
			depth: 2,
			limit: 1,
			select: {
				_status: false,
				publishedAt: false,
				slugLock: false,
				createdAt: false,
				updatedAt: false,
				meta: meta === true ? undefined : false,
			},
		});

		return pages.docs[0];
	} catch (_error) {
		console.error("_error: ", _error);
		return null;
	}
};

export { getPageByTenantAndSlug };
