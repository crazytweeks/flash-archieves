import type { Product } from "@/payload-types";

interface ProductDescriptionProps {
	product: Product;
}

export function ProductDescription({ product }: ProductDescriptionProps) {
	if (!product.longDescription) {
		return null;
	}

	return (
		<div className="border-t pt-8">
			<h2 className="text-2xl font-bold mb-4">Description</h2>
			<div className="prose max-w-none">
				{/* Rich text would be rendered here if you have a rich text renderer */}
				<p className="text-gray-600">
					Product description content would go here.
				</p>
			</div>
		</div>
	);
}
