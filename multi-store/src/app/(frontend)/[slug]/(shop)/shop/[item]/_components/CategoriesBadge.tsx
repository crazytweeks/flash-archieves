import { Chip } from "@heroui/chip";
import Link from "next/link";
import type { ItemCategory } from "@/payload-types";
import { extractObject } from "@/utils/extractObject";

const ShopItemCategories = ({
	categories,
}: {
	categories: ItemCategory[] | null;
}) => {
	return (
		<div className="flex flex-wrap gap-2">
			{categories?.map((category) => {
				const categoryData = extractObject(category);
				if (!categoryData) return null;

				const categoryLink = `/shop/category/${categoryData.slug}`;

				return (
					<Chip
						size="sm"
						as={Link}
						href={categoryLink}
						key={categoryData.id}
						variant="shadow"
						className="text-xs text-gray-500"
					>
						{categoryData.name}
					</Chip>
				);
			})}
		</div>
	);
};

export { ShopItemCategories };
