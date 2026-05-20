import type { Product } from "@/payload-types";
import { ProductDescription } from "./ProductDescription";
import { ProductDetails } from "./ProductDetails";
import { ProductGallery } from "./ProductGallery";
import { RelatedProducts } from "./RelatedProducts";

interface ProductFallbackLayoutProps {
	product: Product;
	relatedProducts: {
		docs: Product[];
	} | null;
}

export function ProductFallbackLayout({
	product,
	relatedProducts,
}: ProductFallbackLayoutProps) {
	return (
		<div className="max-w-4xl mx-auto">
			<div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
				<ProductGallery product={product} />
				<ProductDetails product={product} />
			</div>

			<ProductDescription product={product} />

			<RelatedProducts
				relatedProducts={relatedProducts}
				currentProductId={product.id}
			/>
		</div>
	);
}
