import { Divider } from "@heroui/divider";
import type { FC, PropsWithChildren } from "react";

import { RenderBlocks } from "@/blocks/RenderBlocks";
import type { Product } from "@/payload-types";
import { extractObject } from "@/utils/extractObject";
import { ProductDetails } from "./ProductDetails";
import { ProductGallery as PG } from "./ProductGallery";
import { RelatedProducts } from "./RelatedProducts";

const ProductPageComponent: FC<
	PropsWithChildren<{
		product: Product;
		shopComponent?: React.ReactNode;
		shopButtons?: React.ReactNode;
	}>
> = ({ product, children, shopComponent, shopButtons }) => {
	const item = extractObject(product.item);

	if (!item) return null;

	const relatedProducts = (
		product.relatedProducts?.map((r) => extractObject(r)) ?? []
	).filter((r) => r !== null);

	const additionalMedia =
		(product.useItemMedia ? extractObject(item)?.media : item.media)?.filter(
			(media) => extractObject(media),
		) ?? [];
	const allImages = additionalMedia
		.filter((media) => typeof media === "object")
		.filter((media) => Boolean(media));

	return (
		<div className="m-4">
			{/* Product Section */}
			<div className="grid gap-8 md:grid-cols-2">
				<div className="md:sticky md:top-24 md:self-start md:col-span-1">
					<PG medias={allImages} />
				</div>

				<ProductDetails
					{...product}
					shopComponent={shopComponent}
					shopButtons={shopButtons}
				/>
			</div>

			<Divider className="m-2" />

			<RenderBlocks blocks={product.content} />

			{children}

			<Divider className="m-2" />

			<RelatedProducts products={relatedProducts} />
		</div>
	);
};

export default ProductPageComponent;
