"use client";

import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

interface ShopSearchProps {
	defaultValue?: string;
	placeholder?: string;
}

export function ShopSearch({
	defaultValue = "",
	placeholder = "Search products...",
}: ShopSearchProps) {
	const [searchValue, setSearchValue] = useState(defaultValue);
	const router = useRouter();
	const searchParams = useSearchParams();

	const handleSearch = (e: React.FormEvent) => {
		e.preventDefault();
		const params = new URLSearchParams(searchParams.toString());

		if (searchValue.trim()) {
			params.set("search", searchValue.trim());
		} else {
			params.delete("search");
		}

		// Reset to first page when searching
		params.delete("page");

		router.push(`?${params.toString()}`);
	};

	return (
		<form onSubmit={handleSearch} className="w-full max-w-md">
			<Input
				type="text"
				placeholder={placeholder}
				value={searchValue}
				onChange={(e) => setSearchValue(e.target.value)}
				endContent={
					<Button type="submit" isIconOnly variant="flat" size="sm">
						<Search className="h-4 w-4" />
					</Button>
				}
				classNames={{
					input: "text-sm",
					inputWrapper: "h-10",
				}}
			/>
		</form>
	);
}
