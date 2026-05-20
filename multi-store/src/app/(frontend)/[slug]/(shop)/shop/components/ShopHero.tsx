import { Card, CardBody } from "@heroui/card";
import { Image } from "@heroui/image";
import type { ShopGlobal } from "@/payload-types";

interface ShopHeroProps {
	hero: ShopGlobal["shopHome"]["hero"];
}

export function ShopHero({ hero }: ShopHeroProps) {
	if (!hero?.showHero) {
		return null;
	}

	return (
		<Card className="rounded-none">
			<CardBody className="p-0">
				<div className="relative bg-gradient-to-r from-primary-600 to-secondary-600 text-white">
					{hero.backgroundImage && typeof hero.backgroundImage === "object" && (
						<>
							<Image
								src={hero.backgroundImage.url || ""}
								alt={hero.title || "Shop Hero"}
								className="w-full h-96 object-cover absolute inset-0"
								removeWrapper
							/>
							<div className="absolute inset-0 bg-black/40" />
						</>
					)}
					<div className="relative container mx-auto px-4 py-16 text-center">
						{hero.title && (
							<h1 className="text-4xl md:text-6xl font-bold mb-4">
								{hero.title}
							</h1>
						)}
						{hero.subtitle && (
							<p className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto">
								{hero.subtitle}
							</p>
						)}
					</div>
				</div>
			</CardBody>
		</Card>
	);
}
