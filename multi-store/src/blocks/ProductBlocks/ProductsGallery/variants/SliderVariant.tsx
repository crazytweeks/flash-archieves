"use client";

import { ProductCard } from "../ProductCard";
import type { VariantProps } from "../types";

export const SliderVariant: React.FC<VariantProps> = ({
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
			2: "w-[calc(50%-12px)]",
			3: "w-[calc(33.333%-16px)]",
			4: "w-[calc(25%-18px)]",
		}[normalizedColumns] || "w-[calc(33.333%-16px)]";

	return (
		<div className="slider-container">
			<div className="flex gap-6 overflow-x-auto scrollbar-hide pb-4">
				{products.map((product) => (
					<div
						key={product.id}
						className={`flex-shrink-0 ${cardWidth} min-w-[250px]`}
					>
						<ProductCard
							product={product}
							tenantSlug={tenantSlug}
							showCategory={showCategory}
							showAddToCartButton={showAddToCartButton}
							showViewDetailsButton={showViewDetailsButton}
							variant="slider"
							productCardDesign={productCardDesign}
						/>
					</div>
				))}
			</div>
		</div>
	);
};
