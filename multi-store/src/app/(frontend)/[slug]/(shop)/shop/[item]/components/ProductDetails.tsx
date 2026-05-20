import { Button } from "@heroui/button";
import { Chip } from "@heroui/chip";
import type { Product } from "@/payload-types";

interface ProductDetailsProps {
	product: Product;
}

export function ProductDetails({ product }: ProductDetailsProps) {
	return (
		<div className="space-y-6">
			<div>
				<h1 className="text-3xl font-bold mb-2">{product.name}</h1>
				{product.description && (
					<p className="text-gray-600 text-lg">{product.description}</p>
				)}
			</div>

			{/* Price */}
			{product.pricing?.salePrice && (
				<>
					<div className="text-2xl font-semibold text-green-600">
						Rs {product.pricing.salePrice}
					</div>

					<div className="text-sm text-gray-500 line-through">
						Rs {product.pricing.price}
					</div>
				</>
			)}

			{/* Stock Status */}
			<div className="flex items-center space-x-2">
				<Chip color="success" variant="flat" size="sm">
					In Stock
				</Chip>
			</div>

			{/* Basic Product Info */}
			{typeof product.item === "object" && product.item && (
				<div className="space-y-2 text-sm text-gray-600">
					{product.item.sku && <div>SKU: {product.item.sku}</div>}
					{product.item.brand && typeof product.item.brand === "object" && (
						<div>Brand: {product.item.brand.name}</div>
					)}
					{product.item.category &&
						typeof product.item.category === "object" && (
							<div>Category: {product.item.category.name}</div>
						)}
				</div>
			)}

			{/* Action Buttons */}
			<div className="space-y-3">
				<Button color="primary" size="lg" className="w-full">
					Add to Cart
				</Button>
				<Button variant="bordered" size="lg" className="w-full">
					Add to Wishlist
				</Button>
			</div>
		</div>
	);
}
