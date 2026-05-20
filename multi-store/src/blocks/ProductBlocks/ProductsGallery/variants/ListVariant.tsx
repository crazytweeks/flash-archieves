"use client";

import { ProductCard } from "../ProductCard";
import type { VariantProps } from "../types";

export const ListVariant: React.FC<VariantProps> = ({
	products,
	tenantSlug,
	showCategory,
	showAddToCartButton,
	showViewDetailsButton,
	productCardDesign = "default",
}) => {
	return (
		<div className="space-y-4">
			{products.map((product) => (
				<ProductCard
					key={product.id}
					product={product}
					tenantSlug={tenantSlug}
					showCategory={showCategory}
					showAddToCartButton={showAddToCartButton}
					showViewDetailsButton={showViewDetailsButton}
					variant="list"
					productCardDesign={productCardDesign}
				/>
			))}
		</div>
	);
};
