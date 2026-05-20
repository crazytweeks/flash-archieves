"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import type { Product } from "@/payload-types";
import { ProductCard } from "./ProductCard";

interface RelatedProductsProps {
	products?: Product[];
	title?: string;
}

const RelatedProducts: React.FC<RelatedProductsProps> = ({
	products,
	title = "You might also like",
}) => {
	const scrollRef = useRef<HTMLDivElement>(null);

	const scrollLeft = () => {
		if (scrollRef.current) {
			scrollRef.current.scrollBy({ left: -300, behavior: "smooth" });
		}
	};

	const scrollRight = () => {
		if (scrollRef.current) {
			scrollRef.current.scrollBy({ left: 300, behavior: "smooth" });
		}
	};

	if (!products?.length) return null;

	return (
		<section className="py-10">
			<div className="flex items-center justify-between mb-6">
				<h2 className="text-2xl font-bold ">{title}</h2>
				<div className="flex space-x-2">
					<button
						type={"button"}
						onClick={scrollLeft}
						className="p-2 transition-colors border border-gray-300 rounded-full hover:bg-gray-100"
						aria-label="Scroll left"
					>
						<ChevronLeft size={20} />
					</button>
					<button
						type={"button"}
						onClick={scrollRight}
						className="p-2 transition-colors border border-gray-300 rounded-full hover:bg-gray-100"
						aria-label="Scroll right"
					>
						<ChevronRight size={20} />
					</button>
				</div>
			</div>

			<div
				ref={scrollRef}
				className="flex pb-2 space-x-4 overflow-x-auto hide-scrollbar"
				style={{ scrollbarWidth: "none" }}
			>
				{products.map((product) => (
					<div key={product.id} className="min-w-[260px] max-w-[260px]">
						<ProductCard {...product} />
					</div>
				))}
			</div>
		</section>
	);
};

export { RelatedProducts };
