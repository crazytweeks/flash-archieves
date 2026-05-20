"use client";

import { Lens } from "@repo/custom-ui/animated";
import {
	ScrollArea,
	ScrollBar,
} from "@repo/custom-ui/components/ui/scroll-area";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Media } from "@/components/Media";
import type { LogoIcon, Media as MediaType } from "@/payload-types";
import { extractObject } from "@/utils/extractObject";

interface ProductGalleryProps {
	medias: (MediaType | LogoIcon | number | null)[] | null | undefined;
}

const ProductGallery: React.FC<ProductGalleryProps> = ({ medias }) => {
	const [activeImage, setActiveImage] = useState(0);

	if (!medias || medias.length === 0) {
		return (
			<div className="flex items-center justify-center h-full bg-gray-100 rounded-lg">
				<p className="text-gray-500">No images available</p>
			</div>
		);
	}

	const handlePrevious = () => {
		setActiveImage((prev) => (prev === 0 ? medias.length - 1 : prev - 1));
	};

	const handleNext = () => {
		setActiveImage((prev) => (prev === medias.length - 1 ? 0 : prev + 1));
	};

	return (
		<div className="flex flex-col space-y-4">
			<div className="relative flex items-center justify-center overflow-hidden align-middle rounded-lg aspect-video">
				<Lens>
					<div className="w-full h-full flex items-center justify-center">
						<Media
							resource={medias[activeImage]}
							imgClassName="max-w-full max-h-full object-contain"
							className="max-w-full max-h-full"
							fill={false}
						/>
					</div>

					{medias.length > 1 && (
						<>
							<button
								type="button"
								onClick={handlePrevious}
								className="absolute flex items-center justify-center w-10 h-10 text-gray-800 transition-all duration-200 -translate-y-1/2 rounded-full shadow-sm left-4 top-1/2 bg-white/80 backdrop-blur-sm hover:bg-white"
								aria-label="Previous image"
							>
								<ChevronLeft size={20} />
							</button>
							<button
								type="button"
								onClick={handleNext}
								className="absolute flex items-center justify-center w-10 h-10 text-gray-800 transition-all duration-200 -translate-y-1/2 rounded-full shadow-sm right-4 top-1/2 bg-white/80 backdrop-blur-sm hover:bg-white"
								aria-label="Next image"
							>
								<ChevronRight size={20} />
							</button>
						</>
					)}
				</Lens>
			</div>{" "}
			<ScrollArea className="w-full py-2">
				<div className="flex gap-1">
					{medias.map((media, index) => {
						const mediaItem = extractObject(media);
						if (!mediaItem) return null;
						return (
							<button
								type="button"
								key={`thumbnail-${mediaItem.id}`}
								onClick={() => setActiveImage(index)}
								className={`relative min-w-20 h-20 rounded-md overflow-hidden border-2 transition-all ${
									activeImage === index
										? "border-primary"
										: "border-gray-200 dark:border-gray-700"
								}`}
							>
								<Media
									// videoProps={{
									// 	autoPlay: false,
									// 	controls: false,
									// 	muted: true,
									// 	loop: true,
									// 	preload: "metadata",
									// }}
									resource={mediaItem}
									videoClassName="object-cover"
									alt={mediaItem?.alt ?? ""}
									fill
									size="thumbnail"
									imgClassName="object-contain"
								/>
							</button>
						);
					})}
				</div>
				<ScrollBar orientation="horizontal" />
			</ScrollArea>
		</div>
	);
};

export { ProductGallery };
