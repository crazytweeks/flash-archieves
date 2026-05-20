import type { Product } from "@/payload-types";

interface ProductBreadcrumbsProps {
	product: Product;
}

export function ProductBreadcrumbs({ product }: ProductBreadcrumbsProps) {
	return (
		<nav className="container mx-auto px-4 py-4">
			<ol className="flex space-x-2 text-sm text-gray-600">
				<li>
					<a href={`/`} className="hover:text-blue-600">
						Home
					</a>
				</li>
				<li>/</li>
				<li>
					<a href={`/shop`} className="hover:text-blue-600">
						Shop
					</a>
				</li>
				{typeof product.item === "object" && product.item?.category && (
					<>
						<li>/</li>
						<li>
							<a
								href={`/shop?category=${
									typeof product.item.category === "object"
										? product.item.category.slug
										: ""
								}`}
								className="hover:text-blue-600"
							>
								{typeof product.item.category === "object"
									? product.item.category.name
									: ""}
							</a>
						</li>
					</>
				)}
				<li>/</li>
				<li className="text-gray-900">{product.name}</li>
			</ol>
		</nav>
	);
}
