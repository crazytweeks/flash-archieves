import { unstable_cache } from "next/cache";
import payload from "payload";
import { getTenantFromHost } from "./getTenantFromHost";

interface GetRedirectsOptions {
	tenantId: string | number;
	draft?: boolean;
}

// const fetchRedirects = async ({ tenantId, draft }: GetRedirectsOptions) => {
// 	const res = await payload.find({
// 		collection: "redirect-rules",
// 		where: {
// 			and: [{ tenant: { equals: tenantId } }, { active: { equals: true } }],
// 		},
// 		depth: 0,
// 		draft: draft ?? false,
// 		limit: 1000,
// 		sort: "-priority",
// 	});
// 	return res.docs;
// };

// export const getRedirects = ({ tenantId, draft }: GetRedirectsOptions) => {
// 	const tag = `redirects`;
// 	return unstable_cache(
// 		() => fetchRedirects({ tenantId, draft }),
// 		[tag, String(tenantId)],
// 		{ tags: [tag] },
// 	)();
// };

// Convenience cached accessor using current host header (multi-tenant) – returns active redirects
// export const getCachedRedirects = unstable_cache(
// 	async (host: string) => {
// 		const tenant = (await getTenantFromHost(host, 0)) as {
// 			id?: string | number;
// 		} | null;
// 		if (!tenant?.id) return [] as unknown[];
// 		return fetchRedirects({ tenantId: tenant.id });
// 	},
// 	["redirects_host"],
// 	{ tags: ["redirects"] },
// );

export interface RedirectMatchResult {
	from: string;
	to: string;
	statusCode: number;
	priority?: number;
}

// Simple resolver that picks first matching redirect (supports * wildcard at end)
// export const resolveRedirect = async (
// 	path: string,
// 	tenantId: string | number,
// ) => {
// 	const redirects = (await getRedirects({ tenantId })) as Array<{
// 		from: string;
// 		to: string;
// 		statusCode?: string | number;
// 		priority?: number;
// 	}>;
// 	for (const r of redirects) {
// 		if (!r.from || !r.to) continue;
// 		const code =
// 			typeof r.statusCode === "string"
// 				? parseInt(r.statusCode, 10)
// 				: (r.statusCode ?? 301);
// 		if (r.from.endsWith("*")) {
// 			const base = r.from.slice(0, -1);
// 			if (path.startsWith(base))
// 				return {
// 					from: r.from,
// 					to: r.to,
// 					statusCode: code,
// 					priority: r.priority,
// 				} as RedirectMatchResult;
// 		} else if (r.from === path) {
// 			return {
// 				from: r.from,
// 				to: r.to,
// 				statusCode: code,
// 				priority: r.priority,
// 			} as RedirectMatchResult;
// 		}
// 	}
// 	return null;
// };
