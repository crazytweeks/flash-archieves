"use client";

import { Button } from "@heroui/button";
import { Card, CardHeader } from "@heroui/card";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type React from "react";
import { Media } from "@/components/Media";
import type { Product } from "@/payload-types";
import { extractObject } from "@/utils/extractObject";
import { ShopItemCategories } from "./CategoriesBadge";

const ProductCard: React.FC<Product> = ({
	id,
	name,
	pricing,
	media,
	item,
	slug,
	useItemMedia,
}) => {
	const itemData = extractObject(item);
	if (!itemData) return null;
	const { category, brand, media: itemMedia } = itemData;

	const medias = (useItemMedia ? itemMedia : media)
		?.map((media) => {
			const m = extractObject(media);
			return m ? m : null;
		})
		.filter((media) => media !== null);
	const featured = medias && medias.length > 0 ? medias[0] : null;
	const brandData = brand ? extractObject(brand) : null;
	const categoriesData = category
		? [extractObject(category)].filter((category) => category !== null)
		: null;
	const productUrl = `/shop/${slug}`;

	return (
		<Card
			key={id}
			isBlurred
			className="relative h-full overflow-hidden transition-all duration-300 group"
		>
			<CardHeader className="p-0 m-0 overflow-hidden aspect-square">
				{featured ? (
					<Media
						resource={featured}
						className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
					/>
				) : (
					<div className="flex items-center justify-center w-full h-full bg-gray-100">
						<p className="text-gray-500">No image available</p>
					</div>
				)}
			</CardHeader>
			<div className="flex flex-col h-full p-4">
				{brandData && <h3 className="font-semibold">{brandData.name}</h3>}
				<p className="mb-1 text-xs text-gray-500">
					{categoriesData && categoriesData.length > 0 && (
						<ShopItemCategories categories={categoriesData} />
					)}
				</p>
				<h3 className="mb-2 font-medium text-gray-900 line-clamp-2">{name}</h3>
				<p className="font-semibold text-gray-900">
					Rs.{pricing?.salePrice?.toFixed(2) ?? pricing?.price?.toFixed(2)}
				</p>
			</div>
			<div className="absolute inset-0 z-50 flex items-center justify-center transition-opacity duration-300 opacity-0 group-hover:opacity-100 ">
				<Button
					as={Link}
					href={productUrl}
					endContent={<ChevronRight size={16} />}
					variant="bordered"
					color="primary"
					className="flex items-center justify-center px-4 py-2 space-x-1 text-sm font-medium transition-colors rounded-full shadow-md"
				>
					View Product
				</Button>
			</div>
		</Card>
	);
};

export { ProductCard };
