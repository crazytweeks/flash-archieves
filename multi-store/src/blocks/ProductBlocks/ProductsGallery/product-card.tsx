import { Button } from "@heroui/button";
import { Card, CardBody, CardFooter, CardHeader } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Image } from "@heroui/image";
import { Link } from "@heroui/link";

export interface Product {
	id: number;
	name: string;
	description: string;
	price: string;
	originalPrice?: string;
	image: string;
	category: string;
	badge?: string;
	inStock: boolean;
	rating?: number;
}

interface ProductCardProps {
	product: Product;
	showCategory?: boolean;
	showRating?: boolean;
}

export function ProductCard({
	product,
	showCategory = true,
	showRating = true,
}: ProductCardProps) {
	const discount =
		product.originalPrice && product.price
			? Math.round(
					(1 -
						parseFloat(product.price.replace(/[₹,]/g, "")) /
							parseFloat(product.originalPrice.replace(/[₹,]/g, ""))) *
						100,
				)
			: 0;

	return (
		<Card className="group hover:shadow-xl transition-all duration-300">
			<CardHeader className="p-0 relative overflow-hidden">
				<Image
					src={product.image}
					alt={product.name}
					className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-105"
					classNames={{
						wrapper: "!max-w-none w-full",
						img: "w-full h-64 object-cover",
					}}
				/>

				{/* Badges */}
				<div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
					{product.badge && (
						<Chip
							color={product.badge === "Sale" ? "danger" : "success"}
							variant="solid"
							size="sm"
							className="font-semibold"
						>
							{product.badge}
						</Chip>
					)}
					{discount > 0 && (
						<Chip
							color="danger"
							variant="solid"
							size="sm"
							className="font-semibold"
						>
							-{discount}%
						</Chip>
					)}
				</div>

				{/* Stock Status */}
				<div className="absolute top-4 right-4 z-10">
					<Chip
						color={product.inStock ? "success" : "danger"}
						variant="flat"
						size="sm"
						className="bg-background/80 backdrop-blur-sm"
					>
						{product.inStock ? "In Stock" : "Out of Stock"}
					</Chip>
				</div>

				{/* Category */}
				{showCategory && (
					<div className="absolute bottom-4 left-4 z-10">
						<Chip
							color="primary"
							variant="flat"
							size="sm"
							className="bg-background/80 backdrop-blur-sm"
						>
							{product.category}
						</Chip>
					</div>
				)}
			</CardHeader>

			<CardBody className="p-6">
				<div className="space-y-3">
					<h3 className="text-lg font-bold text-foreground line-clamp-2">
						{product.name}
					</h3>

					<p className="text-foreground-600 text-sm line-clamp-2">
						{product.description}
					</p>

					{/* Rating */}
					{showRating && product.rating && (
						<div className="flex items-center gap-2">
							<div className="flex items-center">
								{[...Array(5)].map((_, i) => (
									<svg
										key={i}
										className={`w-4 h-4 ${
											i < (product.rating ?? 0)
												? "text-yellow-500"
												: "text-gray-300"
										}`}
										fill="currentColor"
										viewBox="0 0 20 20"
									>
										<title>Star</title>
										<path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
									</svg>
								))}
							</div>
							<span className="text-sm text-foreground-600">
								({product.rating.toFixed(1)})
							</span>
						</div>
					)}

					{/* Price */}
					<div className="flex items-center gap-3">
						<span className="text-2xl font-bold text-primary">
							{product.price}
						</span>
						{product.originalPrice && (
							<span className="text-lg text-foreground-400 line-through">
								{product.originalPrice}
							</span>
						)}
					</div>
				</div>
			</CardBody>

			<CardFooter className="p-6 pt-0">
				<div className="flex gap-2 w-full">
					<Button
						color="primary"
						variant="solid"
						className="flex-1 font-semibold"
						isDisabled={!product.inStock}
					>
						{product.inStock ? "Add to Cart" : "Out of Stock"}
					</Button>
					<Button
						variant="bordered"
						color="secondary"
						className="px-4"
						as={Link}
						href={`/multisofts/shop/product/${product.id}`}
					>
						View Details
					</Button>
				</div>
			</CardFooter>
		</Card>
	);
}
