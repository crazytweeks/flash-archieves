import type React from "react";
import { getShopProducts } from "@/app/(frontend)/[slug]/(shop)/shop/_getShopData";
import { ProductCard } from "@/app/(frontend)/[slug]/(shop)/shop/components/ProductCard";

export interface ShopProductGridProps {
	title?: string;
	description?: string;
	itemsPerPage?: number;
	showSearch?: boolean;
	showSort?: boolean;
	showPagination?: boolean;
	categoryFilter?: string;
	brandFilter?: string;
	tagFilter?: string;
	featuredOnly?: boolean;
	blockName?: string;
	tenantSlug: string;
	searchParams?: {
		page?: string;
		search?: string;
		sort?: string;
		category?: string;
		brand?: string;
		tag?: string;
	};
}

export const ShopProductGridComponent: React.FC<ShopProductGridProps> = async ({
	title,
	description,
	itemsPerPage = 12,
	showPagination = true,
	categoryFilter,
	brandFilter,
	tagFilter,
	tenantSlug,
	searchParams = {},
}) => {
	try {
		const products = await getShopProducts(tenantSlug, {
			page: Number(searchParams.page) || 1,
			limit: itemsPerPage,
			category: searchParams.category || categoryFilter,
			brand: searchParams.brand || brandFilter,
			tag: searchParams.tag || tagFilter,
			search: searchParams.search,
			sort: searchParams.sort || "name_asc",
		});

		return (
			<section className="py-8">
				<div className="container mx-auto px-4">
					{/* Header */}
					{(title || description) && (
						<div className="text-center mb-8">
							{title && (
								<h2 className="text-3xl md:text-4xl font-bold mb-4">{title}</h2>
							)}
							{description && (
								<p className="text-default-600 text-lg max-w-2xl mx-auto">
									{description}
								</p>
							)}
						</div>
					)}

					{/* Products Grid */}
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
						{products.docs.map((product) => (
							<ProductCard key={product.id} product={product} />
						))}
					</div>

					{/* Pagination */}
					{showPagination && products.totalPages > 1 && (
						<div className="mt-8">
							<p className="text-center text-sm text-default-500">
								Page {products.page} of {products.totalPages}
							</p>
						</div>
					)}

					{/* No Products Message */}
					{products.docs.length === 0 && (
						<div className="text-center py-12">
							<h3 className="text-xl font-semibold mb-2">No products found</h3>
							<p className="text-default-500">
								Try adjusting your search criteria or browse other categories.
							</p>
						</div>
					)}
				</div>
			</section>
		);
	} catch (error) {
		console.error("Error loading shop products:", error);
		return (
			<section className="py-8">
				<div className="container mx-auto px-4 text-center">
					<h3 className="text-xl font-semibold mb-2">
						Unable to load products
					</h3>
					<p className="text-default-500">
						Please try again later or contact support if the problem persists.
					</p>
				</div>
			</section>
		);
	}
};

export default ShopProductGridComponent;
