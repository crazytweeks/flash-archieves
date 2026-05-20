"use client";

import { ProductCard } from "../ProductCard";
import type { VariantProps } from "../types";

export const CarouselVariant: React.FC<VariantProps> = ({
	products,
	tenantSlug,
	columns = 3,
	showCategory,
	showAddToCartButton,
	showViewDetailsButton,
	productCardDesign = "default",
}) => {
	const normalizedColumns = columns || 3;
	const cardWidth =
		{
			2: "w-[300px]",
			3: "w-[280px]",
			4: "w-[250px]",
		}[normalizedColumns] || "w-[280px]";

	return (
		<div className="overflow-x-auto scrollbar-hide">
			<div className="flex gap-6 pb-4">
				{products.map((product) => (
					<div key={product.id} className={`flex-shrink-0 ${cardWidth}`}>
						<ProductCard
							product={product}
							tenantSlug={tenantSlug}
							showCategory={showCategory}
							showAddToCartButton={showAddToCartButton}
							showViewDetailsButton={showViewDetailsButton}
							variant="carousel"
							productCardDesign={productCardDesign}
						/>
					</div>
				))}
			</div>
		</div>
	);
};
