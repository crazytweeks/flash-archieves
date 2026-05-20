import Image from "next/image";
import type { Product } from "@/payload-types";

interface ProductGalleryProps {
	product: Product;
}

export function ProductGallery({ product }: ProductGalleryProps) {
	return (
		<div className="space-y-4">
			{product.media?.[0] && (
				<div className="aspect-square bg-content2 rounded-lg overflow-hidden">
					{typeof product.media[0] === "object" && product.media[0]?.url ? (
						<Image
							src={product.media[0].url}
							alt={product.media[0].alt ?? product.name ?? ""}
							width={800}
							height={800}
							className="w-full h-full object-cover"
						/>
					) : (
						<div className="w-full h-full flex items-center justify-center text-gray-400">
							No image available
						</div>
					)}
				</div>
			)}
		</div>
	);
}
