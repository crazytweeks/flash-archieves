import type { Product } from "@/payload-types";

export interface VariantProps {
	products: Product[];
	tenantSlug: string;
	columns?: number | null;
	showCategory?: boolean | null;
	showAddToCartButton?: boolean | null;
	showViewDetailsButton?: boolean | null;
	productCardDesign?:
		| "default"
		| "minimal"
		| "detailed"
		| "compact"
		| "featured"
		| null;
}

export interface ProductCardProps {
	product: Product;
	tenantSlug: string;
	showCategory?: boolean | null;
	showAddToCartButton?: boolean | null;
	showViewDetailsButton?: boolean | null;
	variant?:
		| "grid"
		| "carousel"
		| "masonry"
		| "list"
		| "slider"
		| "compact"
		| "showcase";
	productCardDesign?:
		| "default"
		| "minimal"
		| "detailed"
		| "compact"
		| "featured"
		| null;
}
