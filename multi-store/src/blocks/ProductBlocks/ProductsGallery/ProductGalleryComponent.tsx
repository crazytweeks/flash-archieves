import Image from "next/image";
import type { Product } from "@/payload-types";

const ProductGalleryComponent = (props: {
	product: Product;
	showThumbnails?: boolean;
}) => {
	const { product, showThumbnails = true } = props;
	const images = product.media ?? [];

	if (!images?.length) return null;

	const first = images[0];
	const firstUrl = typeof first === "object" ? first.url : undefined;
	const firstAlt = typeof first === "object" ? first.alt : undefined;

	return (
		<section className="space-y-4">
			<div className="aspect-square bg-content2 rounded-lg overflow-hidden">
				{firstUrl ? (
					<Image
						src={firstUrl}
						alt={firstAlt ?? product.name ?? ""}
						width={800}
						height={800}
						className="w-full h-full object-cover"
					/>
				) : null}
			</div>
			{showThumbnails && images.length > 1 ? (
				<div className="grid grid-cols-4 gap-2">
					{images.slice(1, 9).map((m, i) => {
						const media = typeof m === "object" ? m : undefined;
						if (!media || !media.url) return null;

						return (
							<div
								key={`thumb-${media.id}`}
								className="aspect-square rounded-lg overflow-hidden bg-content2"
							>
								<Image
									src={media.url}
									alt={media.alt ?? product.name ?? ""}
									width={200}
									height={200}
									className="w-full h-full object-cover"
								/>
							</div>
						);
					})}
				</div>
			) : null}
		</section>
	);
};

export { ProductGalleryComponent };
