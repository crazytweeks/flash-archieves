"use client";

import { ProductCard } from "../ProductCard";
import type { VariantProps } from "../types";

export const CompactVariant: React.FC<VariantProps> = ({
	products,
	tenantSlug,
	columns = 4,
	showCategory,
	showAddToCartButton,
	showViewDetailsButton,
	productCardDesign = "compact",
}) => {
	const normalizedColumns = columns || 4;
	const gridCols =
		{
			2: "md:grid-cols-2",
			3: "md:grid-cols-3",
			4: "md:grid-cols-2 lg:grid-cols-4",
		}[normalizedColumns] || "md:grid-cols-2 lg:grid-cols-4";

	return (
		<div className="compact-container">
			<div className={`grid grid-cols-2 ${gridCols} gap-3`}>
				{products.map((product) => (
					<ProductCard
						key={product.id}
						product={product}
						tenantSlug={tenantSlug}
						showCategory={showCategory}
						showAddToCartButton={showAddToCartButton}
						showViewDetailsButton={showViewDetailsButton}
						variant="compact"
						productCardDesign={productCardDesign}
					/>
				))}
			</div>
		</div>
	);
};
