import { Button } from "@heroui/button";
import { Card, CardBody, CardFooter } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Image } from "@heroui/image";
import Link from "next/link";
import { Media } from "@/components/Media";
import type { Product } from "@/payload-types";
import { extractObject } from "@/utils/extractObject";
import { getReadyStock } from "../_getStock";

interface ProductCardProps {
	product: Product;
}

export async function ProductCard({ product }: ProductCardProps) {
	const productImage = extractObject(product.media?.[0]);
	const item = extractObject(product.item);
	const itemMedia = item ? extractObject(item.media?.[0]) : null;

	const primaryImage = product.useItemMedia
		? itemMedia || productImage
		: productImage;

	// Compute ready-only stock from ledger
	let readyQty: number | null = null;
	try {
		const itemId =
			typeof product.item === "object" ? product?.item?.id : product.item;
		if (itemId) {
			readyQty = await getReadyStock({ itemId: String(itemId) });
		}
	} catch {
		// best-effort; ignore errors and fallback
		readyQty = null;
	}

	return (
		<Card className="h-full hover:shadow-lg transition-shadow duration-200">
			{/* Product Image */}
			<CardBody className="p-0">
				<div className="relative aspect-square">
					<Media resource={primaryImage} imgClassName="object-cover" fill />
					{product.isFeatured && (
						<Chip color="secondary" size="sm" className="absolute top-2 left-2">
							Featured
						</Chip>
					)}
					{product.pricing?.salePrice &&
						product.pricing.salePrice < product.pricing.price && (
							<Chip color="danger" size="sm" className="absolute top-2 right-2">
								Sale
							</Chip>
						)}
				</div>
			</CardBody>

			{/* Product Info */}
			<CardFooter className="flex flex-col items-start gap-3 p-4">
				<div className="w-full">
					<h3 className="font-semibold text-lg mb-2 line-clamp-2">
						{product.name}
					</h3>

					{product.description && (
						<p className="text-small text-default-500 mb-3 line-clamp-2">
							{product.description}
						</p>
					)}

					{/* Brand */}
					{/* brand now comes from the Item; omit chip here to keep card minimal */}

					{/* Price */}
					{product.pricing && (
						<div className="mb-3">
							<div className="flex items-center gap-2">
								<span className="text-xl font-bold text-success">
									{product.pricing.currency || "USD"} {product.pricing.price}
								</span>
								{product.pricing.salePrice &&
									product.pricing.salePrice < product.pricing.price && (
										<span className="text-sm text-default-400 line-through">
											{product.pricing.currency || "USD"}{" "}
											{product.pricing.price}
										</span>
									)}
							</div>
						</div>
					)}

					{/* Stock Status */}
					{product.inventory?.manageStock && (
						<div className="mb-3">
							{typeof readyQty === "number" ? (
								<Chip
									size="sm"
									color={readyQty > 0 ? "success" : "danger"}
									variant="flat"
								>
									{readyQty > 0 ? `In Stock (${readyQty})` : "Out of Stock"}
								</Chip>
							) : (
								<Chip
									size="sm"
									color={
										product.inventory.stockStatus === "in-stock"
											? "success"
											: product.inventory.stockStatus === "out-of-stock"
												? "danger"
												: "warning"
									}
									variant="flat"
								>
									{product.inventory.stockStatus === "in-stock"
										? `In Stock (${product.inventory.stockQuantity || 0})`
										: product.inventory.stockStatus === "out-of-stock"
											? "Out of Stock"
											: "Backorder"}
								</Chip>
							)}
						</div>
					)}
				</div>

				{/* View Product Button */}
				<Button
					as={Link}
					href={`/shop/${product.slug}`}
					color="primary"
					variant="solid"
					className="w-full"
					size="sm"
				>
					View Product
				</Button>
			</CardFooter>
		</Card>
	);
}
