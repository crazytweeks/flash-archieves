"use client";

import { ProductCard } from "../ProductCard";
import type { VariantProps } from "../types";

export const ShowcaseVariant: React.FC<VariantProps> = ({
	products,
	tenantSlug,
	showCategory,
	showAddToCartButton,
	showViewDetailsButton,
	productCardDesign = "featured",
}) => {
	if (products.length === 0) {
		return (
			<div className="text-center py-8">
				<p className="text-gray-500">No products to showcase</p>
			</div>
		);
	}

	const featuredProduct = products[0];
	const otherProducts = products.slice(1, 5); // Show up to 4 additional products

	return (
		<div className="showcase-container space-y-8">
			{/* Featured Product */}
			<div className="featured-product">
				<h3 className="text-xl font-semibold mb-4">Featured Product</h3>
				<div className="max-w-2xl mx-auto">
					<ProductCard
						product={featuredProduct}
						tenantSlug={tenantSlug}
						showCategory={showCategory}
						showAddToCartButton={showAddToCartButton}
						showViewDetailsButton={showViewDetailsButton}
						variant="showcase"
						productCardDesign={productCardDesign}
					/>
				</div>
			</div>

			{/* Other Products */}
			{otherProducts.length > 0 && (
				<div className="other-products">
					<h4 className="text-lg font-medium mb-4">More Products</h4>
					<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
						{otherProducts.map((product) => (
							<ProductCard
								key={product.id}
								product={product}
								tenantSlug={tenantSlug}
								showCategory={showCategory}
								showAddToCartButton={showAddToCartButton}
								showViewDetailsButton={showViewDetailsButton}
								variant="compact"
								productCardDesign="compact"
							/>
						))}
					</div>
				</div>
			)}
		</div>
	);
};
