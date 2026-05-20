import { getPayload } from "payload";
import payloadConfig from "@/payload.config";
import ShopFiltersComponent, { type ShopFiltersProps } from "./Component";

type Option = { slug: string; name: string };

export default async function ShopFiltersServer(props: ShopFiltersProps) {
	const { showCategories = true, showBrands = true, showTags = true } = props;

	const payload = await getPayload({ config: payloadConfig });

	const [categoriesRes, brandsRes, tagsRes] = await Promise.all([
		showCategories
			? payload.find({
					collection: "item-categories",
					where: { isActive: { equals: true } },
					select: { slug: true, name: true },
					limit: 100,
					sort: "sortOrder",
					overrideAccess: true,
				})
			: Promise.resolve(null),
		showBrands
			? payload.find({
					collection: "item-brands",
					select: { slug: true, name: true },
					limit: 100,
					sort: "name",
					overrideAccess: true,
				})
			: Promise.resolve(null),
		showTags
			? payload.find({
					collection: "tags",
					select: { slug: true, name: true },
					limit: 100,
					sort: "name",
					overrideAccess: true,
				})
			: Promise.resolve(null),
	]);

	const categories: Option[] =
		categoriesRes?.docs?.map((d: any) => ({ slug: d.slug, name: d.name })) ??
		[];
	const brands: Option[] =
		brandsRes?.docs?.map((d: any) => ({ slug: d.slug, name: d.name })) ?? [];
	const tags: Option[] =
		tagsRes?.docs?.map((d: any) => ({ slug: d.slug, name: d.name })) ?? [];

	return (
		<ShopFiltersComponent
			{...props}
			categoriesOptions={categories}
			brandsOptions={brands}
			tagsOptions={tags}
		/>
	);
}
