import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/payload-types";

export async function RelatedProductsComponent(props: {
	products: Product[];
	tenantSlug: string;
	title?: string;
}) {
	const { products, title = "Related Products" } = props;
	if (!products?.length) return null;

	return (
		<section className="mt-12">
			<h2 className="text-2xl font-bold mb-6">{title}</h2>
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
				{products.map((p) => {
					const img = typeof p.media?.[0] === "object" ? p.media[0] : undefined;
					return (
						<div
							key={p.id}
							className="bg-content1 rounded-lg shadow-sm overflow-hidden"
						>
							<div className="aspect-square bg-content2">
								{img?.url ? (
									<Image
										src={img.url}
										alt={img?.alt ?? p.name ?? "Product image"}
										width={400}
										height={400}
										className="w-full h-full object-cover"
									/>
								) : null}
							</div>
							<div className="p-4 space-y-2">
								<h3 className="font-semibold line-clamp-2">{p.name}</h3>
								{p.pricing ? (
									<div className="text-primary font-medium">
										{p.pricing.currency ?? "USD"} {p.pricing.price}
									</div>
								) : null}
								<Link
									href={`/shop/${p.slug}`}
									className="inline-block text-primary hover:underline"
								>
									View product
								</Link>
							</div>
						</div>
					);
				})}
			</div>
		</section>
	);
}
