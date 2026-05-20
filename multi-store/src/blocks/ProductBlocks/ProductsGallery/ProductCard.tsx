"use client";

import { Button, type PressEvent } from "@heroui/react";
import { Eye } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { extractObject } from "@/utils/extractObject";
import type { ProductCardProps } from "./types";

export const ProductCard: React.FC<ProductCardProps> = ({
	product,
	showCategory = true,
	showAddToCartButton = true,
	showViewDetailsButton = true,
	variant = "grid",
	productCardDesign = "default",
}) => {
	const mediaToUse = product.useItemMedia
		? extractObject(product.item)
		: product;
	const medias = mediaToUse?.media?.map((m) => extractObject(m)) || [];

	const firstImage = typeof medias?.[0] === "object" ? medias[0] : undefined;
	const productUrl = `/shop/${product.slug}`;

	const handleViewDetails = (_e: PressEvent) => {
		window.open(productUrl, "_blank");
	};

	// Different card designs
	const getCardDesignClasses = () => {
		switch (productCardDesign) {
			case "minimal":
				return {
					card: "bg-white rounded-md overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 group border border-gray-100",
					image: "aspect-square bg-gray-50 relative overflow-hidden",
					content: "p-3",
					title: "font-medium text-sm text-gray-900 mb-1 line-clamp-2",
					price: "text-sm font-semibold text-gray-700",
					category: "text-xs text-gray-500 mb-1",
				};
			case "detailed":
				return {
					card: "bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 group border border-gray-200",
					image: "aspect-square bg-gray-50 relative overflow-hidden",
					content: "p-6",
					title: "font-bold text-lg text-gray-900 mb-2 line-clamp-2",
					price: "text-xl font-bold text-primary",
					category: "text-sm text-gray-600 mb-2",
				};
			case "compact":
				return {
					card: "bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 group",
					image: "aspect-square bg-gray-50 relative overflow-hidden",
					content: "p-2",
					title: "font-medium text-xs text-gray-900 mb-1 line-clamp-1",
					price: "text-xs font-semibold text-gray-700",
					category: "text-xs text-gray-500 mb-1",
				};
			case "featured":
				return {
					card: "bg-gradient-to-br from-white to-gray-50 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 group border-2 border-primary/20",
					image: "aspect-square bg-gray-50 relative overflow-hidden",
					content: "p-6",
					title: "font-bold text-xl text-gray-900 mb-3 line-clamp-2",
					price: "text-2xl font-bold text-primary",
					category: "text-sm font-medium text-primary mb-2",
				};
			case "default":
			default:
				return {
					card: "bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 group",
					image: "aspect-square bg-gray-50 relative overflow-hidden",
					content: "p-4",
					title: "font-semibold text-base text-gray-900 mb-2 line-clamp-2",
					price: "text-lg font-bold text-primary",
					category: "text-sm text-gray-600 mb-2",
				};
		}
	};

	const designClasses = getCardDesignClasses();

	// Different card layouts based on variant
	const getCardClassName = () => {
		// Base classes from design system
		const baseClass = designClasses.card;

		switch (variant) {
			case "list":
				return baseClass + " flex";
			case "compact":
				return baseClass + " compact-card";
			case "showcase":
				return baseClass + " showcase-card";
			default:
				return baseClass;
		}
	};

	const getImageClassName = () => {
		switch (variant) {
			case "list":
				return "w-32 h-32 bg-muted relative overflow-hidden flex-shrink-0";
			case "compact":
				return "aspect-square bg-muted relative overflow-hidden";
			case "showcase":
				return "aspect-[4/3] bg-muted relative overflow-hidden";
			default:
				return "aspect-square bg-muted relative overflow-hidden";
		}
	};

	if (variant === "list") {
		return (
			<Link href={productUrl} className={getCardClassName()}>
				{/* Product Image */}
				<div className={getImageClassName()}>
					{firstImage?.url ? (
						<Image
							src={firstImage.url}
							alt={firstImage.alt ?? product.name ?? "Product image"}
							fill
							className="object-contain group-hover:scale-105 transition-transform duration-300"
						/>
					) : (
						<div className="w-full h-full flex items-center justify-center text-muted-foreground">
							No Image
						</div>
					)}
				</div>

				{/* Product Info */}
				<div className="flex-1 p-4 flex flex-col justify-between">
					<div className="space-y-2">
						<h3 className="font-semibold line-clamp-2 group-hover:text-primary transition-colors">
							{product.name}
						</h3>

						{showCategory && product.tags && product.tags.length > 0 && (
							<p className="text-sm text-muted-foreground">
								{typeof product.tags[0] === "object"
									? product.tags[0].name
									: product.tags[0]}
							</p>
						)}

						{product.description && (
							<p className="text-sm text-muted-foreground line-clamp-2">
								{product.description}
							</p>
						)}

						{product.pricing?.price && (
							<p className="text-lg font-bold text-primary">
								{product.pricing.currency === "INR" ? "₹" : "$"}
								{product.pricing.price}
								{product.pricing.salePrice && (
									<span className="text-sm text-muted-foreground line-through ml-2">
										{product.pricing.currency === "INR" ? "₹" : "$"}
										{product.pricing.salePrice}
									</span>
								)}
							</p>
						)}
					</div>

					{/* Action Buttons */}
					<div className="flex gap-2 mt-4">
						{showViewDetailsButton && (
							<Link
								href={productUrl}
								className="text-sm text-muted-foreground hover:text-primary transition-colors"
							>
								View Details
							</Link>
						)}
						{showAddToCartButton && (
							<AddToCartButton product={product} size="sm" variant="solid" />
						)}
					</div>
				</div>
			</Link>
		);
	}

	return (
		<Link href={productUrl} className={getCardClassName()}>
			{/* Product Image */}
			<div className={getImageClassName()}>
				{firstImage?.url ? (
					<Image
						src={firstImage.url}
						alt={firstImage.alt ?? product.name ?? "Product image"}
						fill
						className="object-contain group-hover:scale-105 transition-transform duration-300"
					/>
				) : (
					<div className="w-full h-full flex items-center justify-center text-muted-foreground">
						No Image
					</div>
				)}

				{/* Overlay buttons for grid variants */}
				<div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
					{showViewDetailsButton && (
						<Button
							size="sm"
							variant="solid"
							color="default"
							onPress={handleViewDetails}
							isIconOnly
						>
							<Eye className="w-4 h-4" />
						</Button>
					)}
					{showAddToCartButton && (
						<AddToCartButton product={product} size="sm" variant="solid" />
					)}
				</div>

				{/* Featured badge */}
				{product.isFeatured && (
					<div className="absolute top-2 right-2">
						<span className="bg-yellow-500 text-white text-xs px-2 py-1 rounded-full">
							⭐ Featured
						</span>
					</div>
				)}
			</div>

			{/* Product Info */}
			<div className="p-4 space-y-2">
				<h3 className="font-semibold line-clamp-2 group-hover:text-primary transition-colors">
					{product.name}
				</h3>

				{showCategory && product.tags && product.tags.length > 0 && (
					<p className="text-sm text-muted-foreground">
						{typeof product.tags[0] === "object"
							? product.tags[0].name
							: product.tags[0]}
					</p>
				)}

				{variant === "showcase" && product.description && (
					<p className="text-sm text-muted-foreground line-clamp-2">
						{product.description}
					</p>
				)}

				{product.pricing?.price && (
					<div className="flex items-center gap-2">
						<p className="text-lg font-bold text-primary">
							{product.pricing.currency === "INR" ? "₹" : "$"}
							{product.pricing.price}
						</p>
						{product.pricing.salePrice && (
							<p className="text-sm text-muted-foreground line-through">
								{product.pricing.currency === "INR" ? "₹" : "$"}
								{product.pricing.salePrice}
							</p>
						)}
					</div>
				)}

				{/* Action buttons for compact variant */}
				{variant === "compact" && (
					<div className="flex gap-1 mt-2">
						{showViewDetailsButton && (
							<Button
								size="sm"
								variant="ghost"
								onPress={handleViewDetails}
								isIconOnly
							>
								<Eye className="w-4 h-4" />
							</Button>
						)}
						{showAddToCartButton && (
							<AddToCartButton product={product} size="sm" variant="solid" />
						)}
					</div>
				)}
			</div>
		</Link>
	);
};
