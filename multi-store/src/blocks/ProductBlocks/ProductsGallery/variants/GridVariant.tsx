"use client";

import { ProductCard } from "../ProductCard";
import type { VariantProps } from "../types";
export const GridVariant: React.FC<VariantProps> = ({
	products,
	tenantSlug,
	columns = 3,
	showCategory,
	showAddToCartButton,
	showViewDetailsButton,
	productCardDesign = "default",
}) => {
	const normalizedColumns = columns || 3;
	const gridCols =
		{
			2: "md:grid-cols-2",
			3: "md:grid-cols-2 lg:grid-cols-3",
			4: "md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
		}[normalizedColumns] || "md:grid-cols-2 lg:grid-cols-3";

	return (
		<div className={`grid grid-cols-1 ${gridCols} gap-6`}>
			{products.map((product) => (
				<ProductCard
					key={product.id}
					product={product}
					tenantSlug={tenantSlug}
					showCategory={showCategory}
					showAddToCartButton={showAddToCartButton}
					showViewDetailsButton={showViewDetailsButton}
					variant="grid"
					productCardDesign={productCardDesign}
				/>
			))}
		</div>
	);
};
