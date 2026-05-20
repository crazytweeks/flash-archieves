import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { Suspense, unstable_ViewTransition as ViewTransition } from "react";

import { RenderHero } from "@/blocks/heros/RenderHero";
import { RenderBlocks } from "@/blocks/RenderBlocks";
import { OverlayRenderer } from "@/components/overlays/OverlayRenderer";
// import { PayloadRedirects } from "@/components/payload/PayloadRedirects";
import { generateMeta } from "@/utils/generateMeta";
import { getPageOverlays } from "@/utils/overlays";
import { getPageByTenantAndSlug } from "./_getPage";

// export const dynamic = "force-dynamic"; // This page should always be dynamic
// export const revalidate = 60; // Disable revalidation for this page

import configPromise from "@payload-config";
import { LivePreviewListener } from "@repo/providers";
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
				page: slug ?? "home",
				slug: extractObject(tenant)?.domain || "default",
			};
		});

		const slugRoutes = pages.docs?.map(({ slug, tenant }) => {
			return {
				page: slug,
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

type Args = {
	params: Promise<{
		slug: string;
		page: string;
	}>;
};

export default async function Page({ params: paramsPromise }: Args) {
	const { isEnabled: draft } = await draftMode();
	const { slug: tenantSlug, page: pageSlug } = await paramsPromise;
	const url = `/${tenantSlug}/${pageSlug}`;

	const pageData = await getPageByTenantAndSlug(tenantSlug, pageSlug, {
		draft,
	});

	if (!pageData) {
		return (
			<div>
				{/* <PayloadRedirects url={url} disableNotFound /> */}

				{draft && <LivePreviewListener />}

				<div className="max-w-2xl mx-auto px-4 py-8">
					<h1 className="text-3xl font-bold mb-4">Page Not Found</h1>
					<p className="text-gray-600">
						The page you are looking for does not exist.
					</p>
					<p className="text-gray-600">
						Please check the URL or return to the homepage.
					</p>

					<pre>{`Requested URL: ${url}\nSlug: ${tenantSlug}\nPage: ${pageSlug}\nDraft: ${draft}`}</pre>
				</div>
			</div>
		);
	}

	const { hero, content } = pageData;
	const pageOverlays = getPageOverlays(pageData);

	return (
		<ViewTransition>
			<article className="transition-colors duration-200">
				<RenderHero {...hero} />
				<Suspense
					fallback={
						<div className="h-96 bg-slate-200">
							<div className="w-full h-full rounded-lg animate-pulse bg-slate-300" />
						</div>
					}
				>
					<RenderBlocks blocks={content.layout} />
				</Suspense>

				<LivePreviewListener />
			</article>

			{/* Page-specific overlays */}
			{pageOverlays.length > 0 && <OverlayRenderer overlays={pageOverlays} />}
		</ViewTransition>
	);
}

export async function generateMetadata({
	params: paramsPromise,
}: Args): Promise<Metadata> {
	const { isEnabled: draft } = await draftMode();
	const { slug: tenantSlug, page: pageSlug } = await paramsPromise;

	try {
		const pageData = await getPageByTenantAndSlug(tenantSlug, pageSlug, {
			draft,
			meta: true,
		});

		if (!pageData) return {};
		return generateMeta({ doc: pageData, tenant: tenantSlug });
	} catch (error) {
		console.error(error);
		return {};
	}
}
