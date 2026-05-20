"use client";

import { Select, SelectItem } from "@heroui/select";
import { useRouter, useSearchParams } from "next/navigation";

interface ShopSortProps {
	defaultValue?: string;
}

const sortOptions = [
	{ key: "name_asc", label: "Name (A-Z)" },
	{ key: "name_desc", label: "Name (Z-A)" },
	{ key: "price_asc", label: "Price (Low to High)" },
	{ key: "price_desc", label: "Price (High to Low)" },
	{ key: "created_desc", label: "Newest First" },
	{ key: "created_asc", label: "Oldest First" },
];

export function ShopSort({ defaultValue = "name_asc" }: ShopSortProps) {
	const router = useRouter();
	const searchParams = useSearchParams();

	const handleSortChange = (value: string) => {
		const params = new URLSearchParams(searchParams.toString());

		if (value && value !== "name_asc") {
			params.set("sort", value);
		} else {
			params.delete("sort");
		}

		// Reset to first page when sorting
		params.delete("page");

		router.push(`?${params.toString()}`);
	};

	return (
		<Select
			label="Sort by"
			placeholder="Select sorting"
			defaultSelectedKeys={[defaultValue]}
			onSelectionChange={(keys) => {
				const value = Array.from(keys)[0] as string;
				handleSortChange(value);
			}}
			className="w-48"
			size="sm"
		>
			{sortOptions.map((option) => (
				<SelectItem key={option.key}>{option.label}</SelectItem>
			))}
		</Select>
	);
}
