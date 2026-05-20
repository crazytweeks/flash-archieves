import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type React from "react";
// Removed unused imports (Page/Post/getCachedDocument) after simplifying redirect resolution
// import { getCachedRedirects, resolveRedirect } from "@/utils/getRedirects";
import { getTenantFromHost } from "@/utils/getTenantFromHost";

interface Props {
	disableNotFound?: boolean;
	url: string;
}

/* This component helps us with SSR based dynamic redirects */
export const PayloadRedirects: React.FC<Props> = async ({
	disableNotFound,
	url,
}) => {
	const slug = url.startsWith("/") ? url.slice(1) : url;

	const host = (await headers()).get("host") || "localhost";

	// Resolve tenant for wildcard/priority-based redirect resolution
	const tenant = await getTenantFromHost(host);
	const tenantId = (tenant as { id?: string | number } | null)?.id;
	// if (tenantId) {
	// 	const match = await resolveRedirect(`/${slug}`, tenantId);
	// 	if (match) {
	// 		redirect(match.to);
	// 	}
	// } else {
	// 	// fallback legacy direct list in absence of tenant id
	// 	const redirects = (await getCachedRedirects(host)) as Array<{
	// 		from?: string;
	// 		to?: string;
	// 	}>;
	// 	const direct = redirects.find((r) => r?.from === slug);
	// 	if (direct?.to) redirect(direct.to);
	// }

	if (disableNotFound) return null;

	notFound();
};
