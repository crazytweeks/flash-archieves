"use client";

import { ProductCard } from "../ProductCard";
import type { VariantProps } from "../types";

export const MasonryVariant: React.FC<VariantProps> = ({
	products,
	tenantSlug,
	columns = 3,
	showCategory,
	showAddToCartButton,
	showViewDetailsButton,
	productCardDesign = "default",
}) => {
	const normalizedColumns = columns || 3;
	const columnClass =
		{
			2: "columns-1 md:columns-2",
			3: "columns-1 md:columns-2 lg:columns-3",
			4: "columns-1 md:columns-2 lg:columns-3 xl:columns-4",
		}[normalizedColumns] || "columns-1 md:columns-2 lg:columns-3";

	return (
		<div className={`masonry-container ${columnClass} gap-6`}>
			{products.map((product) => (
				<div key={product.id} className="break-inside-avoid mb-6">
					<ProductCard
						product={product}
						tenantSlug={tenantSlug}
						showCategory={showCategory}
						showAddToCartButton={showAddToCartButton}
						showViewDetailsButton={showViewDetailsButton}
						variant="masonry"
						productCardDesign={productCardDesign}
					/>
				</div>
			))}
		</div>
	);
};
