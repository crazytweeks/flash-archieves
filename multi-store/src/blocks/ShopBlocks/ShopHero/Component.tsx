import { Button } from "@heroui/button";
import { Card } from "@heroui/card";
import { Image } from "@heroui/image";
import type React from "react";

export interface ShopHeroProps {
	title?: string;
	subtitle?: string;
	description?: string;
	backgroundImage?: {
		url?: string;
		alt?: string;
	};
	showOverlay?: boolean;
	overlayOpacity?: number;
	textAlignment?: "left" | "center" | "right";
	ctaText?: string;
	ctaLink?: string;
	showCta?: boolean;
	blockName?: string;
}

export const ShopHeroComponent: React.FC<ShopHeroProps> = ({
	title,
	subtitle,
	description,
	backgroundImage,
	showOverlay = true,
	overlayOpacity = 40,
	textAlignment = "center",
	ctaText,
	ctaLink,
	showCta = false,
}) => {
	const alignmentClasses = {
		left: "text-left",
		center: "text-center",
		right: "text-right",
	};

	return (
		<section className="relative h-96 md:h-[500px] lg:h-[600px] overflow-hidden">
			<Card className="h-full rounded-none">
				{/* Background Image */}
				{backgroundImage?.url && (
					<div className="absolute inset-0 z-0">
						<Image
							src={backgroundImage.url}
							alt={backgroundImage.alt || "Shop Hero"}
							className="w-full h-full object-cover"
							classNames={{
								wrapper: "!max-w-none w-full h-full",
								img: "w-full h-full object-cover",
							}}
						/>
					</div>
				)}

				{/* Overlay */}
				{showOverlay && (
					<div
						className={`absolute inset-0 z-10 bg-black`}
						style={{ opacity: overlayOpacity / 100 }}
					/>
				)}

				{/* Content */}
				<div
					className={`relative z-20 h-full flex items-center justify-center px-4 ${!backgroundImage?.url ? "bg-gradient-to-r from-primary to-secondary" : ""}`}
				>
					<div
						className={`container mx-auto ${alignmentClasses[textAlignment]}`}
					>
						<div className="max-w-4xl mx-auto text-white">
							{subtitle && (
								<p className="text-lg md:text-xl mb-4 opacity-90">{subtitle}</p>
							)}

							{title && (
								<h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6">
									{title}
								</h1>
							)}

							{description && (
								<p className="text-lg md:text-xl mb-8 opacity-90 max-w-2xl mx-auto">
									{description}
								</p>
							)}

							{showCta && ctaText && ctaLink && (
								<div className="flex justify-center">
									<Button
										as="a"
										href={ctaLink}
										size="lg"
										color="primary"
										variant="solid"
										className="font-semibold px-8 py-3"
									>
										{ctaText}
									</Button>
								</div>
							)}
						</div>
					</div>
				</div>
			</Card>
		</section>
	);
};

export default ShopHeroComponent;
