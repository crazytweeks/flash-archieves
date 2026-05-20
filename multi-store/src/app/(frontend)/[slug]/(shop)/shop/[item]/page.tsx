import { Button } from "@heroui/button";
import { LivePreviewListener } from "@repo/providers";
import type { Metadata } from "next";
import { draftMode } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { RenderBlocks } from "@/blocks/RenderBlocks";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { generateMeta } from "@/utils/generateMeta";
import {
	getCachedProductBySlug,
	getCachedShopData,
	getCachedShopProducts,
} from "@/utils/getCachedShopData";
import ProductPageComponent from "./_components/Component";
import { ProductBreadcrumbs, ProductNotFound } from "./components";

type Args = {
	params: Promise<{
		slug: string;
		item: string;
	}>;
};

export default async function ProductPage({ params: paramsPromise }: Args) {
	const { isEnabled: draft } = await draftMode();
	const { slug, item } = await paramsPromise;

	// Get shop configuration and product data
	const [shopData, product] = await Promise.all([
		getCachedShopData(slug)({ draft }),
		getCachedProductBySlug(item, slug)({ draft }),
	]);

	if (!shopData?.productPages?.enableProductPages || !product) {
		return (
			<div>
				{/* <PayloadRedirects url={url} disableNotFound /> */}
				{draft && <LivePreviewListener />}
				<ProductNotFound />
			</div>
		);
	}

	// Get related products if enabled
	type ProductsPage = Awaited<
		ReturnType<ReturnType<typeof getCachedShopProducts>>
	>;
	let relatedProducts: ProductsPage | null = null;
	if (shopData.productPages?.productTemplate?.showRelatedProducts) {
		const relatedCount =
			shopData.productPages.productTemplate.relatedProductsCount || 4;
		relatedProducts = await getCachedShopProducts(slug, {
			limit: relatedCount,
			category:
				typeof product.item === "object" &&
				product.item?.category &&
				typeof product.item.category === "object"
					? (product.item.category.slug ?? undefined)
					: undefined,
		})({ draft });
	}

	return (
		<article className="transition-colors duration-200">
			{draft && <LivePreviewListener />}

			{shopData.productPages?.productTemplate?.showBreadcrumbs && (
				<ProductBreadcrumbs product={product} />
			)}

			<div className="container mx-auto px-4 py-8">
				<Suspense>
					{shopData.productPages?.productTemplate?.layout?.length ? (
						<RenderBlocks
							blocks={
								(shopData.productPages?.productTemplate
									?.layout as unknown as Parameters<
									typeof RenderBlocks
								>[0]["blocks"]) ?? []
							}
							tenantSlug={slug}
							product={product}
							relatedProducts={
								relatedProducts?.docs
									?.filter((p) => p.id !== product.id)
									?.slice(
										0,
										shopData.productPages?.productTemplate
											?.relatedProductsCount || 4,
									) || []
							}
						/>
					) : (
						<ProductPageComponent
							product={product}
							shopButtons={
								<div className="flex flex-col gap-3 w-full">
									<AddToCartButton
										product={product}
										variant="solid"
										size="lg"
										className="w-full"
									/>
									<Button
										href="https://wa.me/919036030200"
										variant="bordered"
										as={Link}
										size="lg"
										className="w-full"
									>
										Contact for More Info
									</Button>
								</div>
							}
						/>
					)}
				</Suspense>
			</div>
		</article>
	);
}

export async function generateMetadata({
	params: paramsPromise,
}: Args): Promise<Metadata> {
	const { slug, item } = await paramsPromise;
	const product = await getCachedProductBySlug(item, slug)({ draft: false });

	if (!product) {
		return {
			title: "Product Not Found",
			description: "The product you are looking for does not exist.",
		};
	}

	return generateMeta({
		doc: {
			slug: product.slug ?? undefined,
			meta: {
				title: product.meta?.title || product.name,
				description:
					product.meta?.description ||
					product.description ||
					`Shop ${product.name}`,
				image:
					product.media?.[0] && typeof product.media[0] === "object"
						? product.media[0]
						: undefined,
			},
		},
	});
}
