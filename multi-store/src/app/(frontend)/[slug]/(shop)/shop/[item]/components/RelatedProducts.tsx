import type { Product } from "@/payload-types";
import { ProductCard } from "../../components/ProductCard";

interface RelatedProductsProps {
	relatedProducts: {
		docs: Product[];
	} | null;
	currentProductId: string;
}

export function RelatedProducts({
	relatedProducts,
	currentProductId,
}: RelatedProductsProps) {
	if (!relatedProducts?.docs?.length) {
		return null;
	}

	return (
		<div className="border-t pt-8 mt-8">
			<h2 className="text-2xl font-bold mb-6">Related Products</h2>
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
				{relatedProducts.docs
					.filter((p) => p.id !== currentProductId)
					.slice(0, 4)
					.map((relatedProduct) => (
						<ProductCard key={relatedProduct.id} product={relatedProduct} />
					))}
			</div>
		</div>
	);
}
