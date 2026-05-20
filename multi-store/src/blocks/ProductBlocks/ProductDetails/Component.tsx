import { Chip } from "@heroui/chip";
import { getReadyStock } from "@/app/(frontend)/[slug]/(shop)/shop/_getStock";
import type { Product } from "@/payload-types";

export async function ProductDetailsComponent(props: { product: Product }) {
	const { product } = props;
	const itemId =
		typeof product.item === "object" ? product.item?.id : product.item;
	const readyQty = itemId ? await getReadyStock({ itemId: String(itemId) }) : 0;
	return (
		<section className="space-y-4">
			<h2 className="text-2xl font-bold">{product.name}</h2>
			{product.description ? (
				<p className="text-default-500">{product.description}</p>
			) : null}
			<div>
				<Chip
					size="sm"
					color={readyQty > 0 ? "success" : "danger"}
					variant="flat"
				>
					{readyQty > 0 ? `In Stock (${readyQty})` : "Out of Stock"}
				</Chip>
			</div>
		</section>
	);
}
