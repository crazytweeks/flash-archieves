import { LivePreviewListener } from "@repo/providers";
import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { Suspense } from "react";
import { RenderBlocks } from "@/blocks/RenderBlocks";
// import { PayloadRedirects } from "@/components/payload/PayloadRedirects";
import { generateMeta } from "@/utils/generateMeta";
import {
	type GetCachedShopProductsFilters,
	getCachedShopData,
	getCachedShopProducts,
} from "@/utils/getCachedShopData";
import { ProductCard } from "./components/ProductCard";
import { ShopHero } from "./components/ShopHero";
import { ShopPagination } from "./components/ShopPagination";
import { ShopSearch } from "./components/ShopSearch";
import { ShopSort } from "./components/ShopSort";

type Args = {
	params: Promise<{
		slug: string;
	}>;
	searchParams: Promise<{
		[key: string | "page" | "category" | "brand" | "tag" | "search" | "sort"]:
			| string
			| undefined;
	}>;
};

// export const dynamic = "force-static"; // Ensure the page is statically generated
// export const dynamicParams = false; // Disable dynamic params, only use those returned by generateStaticParams

export default async function ShopPage({
	params: paramsPromise,
	searchParams: searchParamsPromise,
}: PageProps<"/[slug]/shop">) {
	const { isEnabled: draft } = await draftMode();
	const params = await paramsPromise;
	const { slug } = params;
	const searchParams = await searchParamsPromise;
	// const url = `/shop`;

	// Get shop configuration
	const shopData = await getCachedShopData(slug)({ draft });
	// const shopData = await getCachedData({ draft });

	if (!shopData?.shopHome?.isEnabled) {
		return (
			<div>
				{/* <PayloadRedirects url={url} disableNotFound /> */}
				{draft && <LivePreviewListener />}
				<div className="max-w-2xl mx-auto px-4 py-8">
					<h1 className="text-3xl font-bold mb-4">Shop Not Available</h1>
					<p className="text-gray-600">
						The shop is currently not available. Please check back later.
					</p>
				</div>
			</div>
		);
	}

	// Parse search params
	const page = Number(searchParams.page) || 1;
	const category = searchParams.category;
	const brand = searchParams.brand;
	const tag = searchParams.tag;
	const search =
		typeof searchParams.search === "string" ? searchParams.search : undefined;
	const sort =
		typeof searchParams.sort === "string"
			? searchParams.sort
			: shopData.shopSettings?.defaultSortOrder || "name_asc";

	const filters: GetCachedShopProductsFilters = {
		page,
		limit: shopData.shopSettings?.itemsPerPage || 12,
		category,
		brand,
		tag,
		search,
		sort,
	};

	// Get products
	const getCachedProducts = getCachedShopProducts(slug, filters);

	const products = await getCachedProducts({ draft });

	return (
		<article className="transition-colors duration-200">
			{draft && <LivePreviewListener />}

			{/* Hero Section */}
			<ShopHero hero={shopData.shopHome?.hero} />

			{/* Main Shop Content */}
			<div className="container mx-auto px-4 py-8">
				{/* Page Title (if no hero) */}
				{!shopData.shopHome?.hero?.showHero && (
					<div className="mb-8">
						<h1 className="text-3xl md:text-4xl font-bold mb-4">
							{shopData.shopHome?.title || "Shop"}
						</h1>
						{shopData.shopHome?.description && (
							<p className="text-default-500 text-lg">
								{shopData.shopHome.description}
							</p>
						)}
					</div>
				)}

				{/* Shop Controls */}
				<div className="mb-8 flex flex-col md:flex-row gap-4 justify-between">
					{/* Search */}
					{shopData.shopSettings?.enableSearch && <ShopSearch />}

					{/* Sort */}
					{shopData.shopSettings?.enableSorting && <ShopSort />}
				</div>

				{/* Products Grid */}
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
					{products.docs.map((product) => (
						<ProductCard key={product.id} product={product} />
					))}
				</div>

				{/* Pagination */}
				{products.totalPages > 1 && (
					<ShopPagination currentPage={page} totalPages={products.totalPages} />
				)}

				{/* Custom Layout Blocks */}
				{shopData.shopHome?.layout && shopData.shopHome.layout.length > 0 && (
					<Suspense
						fallback={
							<div className="h-96 bg-slate-200 mt-8">
								<div className="w-full h-full rounded-lg animate-pulse bg-slate-300" />
							</div>
						}
					>
						<RenderBlocks
							blocks={shopData.shopHome.layout}
							tenantSlug={slug}
							searchParams={{
								page: page.toString(),
								search: search || "",
								sort: sort || "",
								category: category || "",
								brand: brand || "",
								tag: tag || "",
							}}
						/>
					</Suspense>
				)}
			</div>
		</article>
	);
}

export async function generateMetadata({
	params: paramsPromise,
}: Args): Promise<Metadata> {
	const { slug } = await paramsPromise;
	const { isEnabled: draft } = await draftMode();
	const getCachedData = getCachedShopData(slug);
	const shopData = await getCachedData({ draft });

	const title = shopData?.seo?.metaTitle || shopData?.shopHome?.title || "Shop";
	const description =
		shopData?.seo?.metaDescription ||
		shopData?.shopHome?.description ||
		"Browse our products";
	const image = shopData?.seo?.metaImage;

	const meta = await generateMeta({
		doc: {
			...shopData,
			meta: {
				title,
				description,
				image,
			},
		},
	});

	return meta;
}
