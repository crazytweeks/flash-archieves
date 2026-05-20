"use client";

import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { Checkbox } from "@heroui/checkbox";
import { Divider } from "@heroui/divider";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export interface ShopFiltersProps {
	title?: string;
	showCategories?: boolean;
	showBrands?: boolean;
	showTags?: boolean;
	tenantSlug?: string;
	categoriesOptions?: { slug: string; name: string }[];
	brandsOptions?: { slug: string; name: string }[];
	tagsOptions?: { slug: string; name: string }[];
}

// Minimal client-side filter panel. Replace with server-backed options as needed.
export default function ShopFiltersComponent({
	title = "Filter Products",
	showCategories = true,
	showBrands = true,
	showTags = true,
	categoriesOptions,
	brandsOptions,
	tagsOptions,
}: ShopFiltersProps) {
	const searchParams = useSearchParams();
	const router = useRouter();

	const [selected, setSelected] = useState<{
		category?: string;
		brand?: string;
		tag?: string;
	}>(() => ({
		category: searchParams.get("category") ?? undefined,
		brand: searchParams.get("brand") ?? undefined,
		tag: searchParams.get("tag") ?? undefined,
	}));

	useEffect(() => {
		setSelected({
			category: searchParams.get("category") ?? undefined,
			brand: searchParams.get("brand") ?? undefined,
			tag: searchParams.get("tag") ?? undefined,
		});
	}, [searchParams]);

	const updateParam = (key: "category" | "brand" | "tag", value?: string) => {
		const params = new URLSearchParams(searchParams.toString());

		if (value) params.set(key, value);
		else params.delete(key);

		params.delete("page"); // reset pagination on filter change
		router.push(`?${params.toString()}`);
	};

	return (
		<aside>
			<Card>
				<CardBody className="space-y-4">
					<h3 className="text-lg font-semibold">{title}</h3>

					{showCategories && (
						<div>
							<div className="text-sm font-medium mb-2">Category</div>
							<div className="space-y-2">
								{(
									categoriesOptions ?? [
										{ slug: "electronics", name: "Electronics" },
										{ slug: "fashion", name: "Fashion" },
										{ slug: "home", name: "Home" },
									]
								).map((c) => (
									<Checkbox
										key={c.slug}
										isSelected={selected.category === c.slug}
										onChange={(checked) =>
											updateParam("category", checked ? c.slug : undefined)
										}
									>
										{c.name}
									</Checkbox>
								))}
							</div>
						</div>
					)}

					<Divider />

					{showBrands && (
						<div>
							<div className="text-sm font-medium mb-2">Brand</div>
							<div className="space-y-2">
								{(
									brandsOptions ?? [
										{ slug: "acme", name: "Acme" },
										{ slug: "globex", name: "Globex" },
										{ slug: "initech", name: "Initech" },
									]
								).map((b) => (
									<Checkbox
										key={b.slug}
										isSelected={selected.brand === b.slug}
										onChange={(checked) =>
											updateParam("brand", checked ? b.slug : undefined)
										}
									>
										{b.name}
									</Checkbox>
								))}
							</div>
						</div>
					)}

					<Divider />

					{showTags && (
						<div>
							<div className="text-sm font-medium mb-2">Tags</div>
							<div className="space-y-2">
								{(
									tagsOptions ?? [
										{ slug: "new", name: "New" },
										{ slug: "sale", name: "Sale" },
										{ slug: "featured", name: "Featured" },
									]
								).map((t) => (
									<Checkbox
										key={t.slug}
										isSelected={selected.tag === t.slug}
										onChange={(checked) =>
											updateParam("tag", checked ? t.slug : undefined)
										}
									>
										{t.name}
									</Checkbox>
								))}
							</div>
						</div>
					)}

					<Divider />

					<Button
						color="default"
						variant="flat"
						onPress={() => {
							const params = new URLSearchParams(searchParams.toString());
							params.delete("category");
							params.delete("brand");
							params.delete("tag");
							params.delete("page");
							router.push(`?${params.toString()}`);
						}}
					>
						Clear filters
					</Button>
				</CardBody>
			</Card>
		</aside>
	);
}
