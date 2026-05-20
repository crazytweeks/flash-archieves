"use client";

import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { Input } from "@heroui/input";
import { Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import type React from "react";
import { useState } from "react";

export interface ShopSearchProps {
	title?: string;
	placeholder?: string;
	showTitle?: boolean;
	buttonText?: string;
	variant?: "default" | "compact" | "fullwidth";
	blockName?: string;
}

export const ShopSearchComponent: React.FC<ShopSearchProps> = ({
	title = "Search Products",
	placeholder = "Search products...",
	showTitle = true,
	buttonText = "Search",
	variant = "default",
}) => {
	const router = useRouter();
	const searchParams = useSearchParams();
	const [searchValue, setSearchValue] = useState(
		searchParams.get("search") || "",
	);

	const handleSearch = (e: React.FormEvent) => {
		e.preventDefault();
		const params = new URLSearchParams(searchParams.toString());

		if (searchValue.trim()) {
			params.set("search", searchValue.trim());
		} else {
			params.delete("search");
		}

		params.delete("page"); // Reset to first page
		router.push(`?${params.toString()}`);
	};

	const handleClear = () => {
		setSearchValue("");
		const params = new URLSearchParams(searchParams.toString());
		params.delete("search");
		params.delete("page");
		router.push(`?${params.toString()}`);
	};

	if (variant === "compact") {
		return (
			<form onSubmit={handleSearch} className="flex gap-2 max-w-md">
				<Input
					value={searchValue}
					onChange={(e) => setSearchValue(e.target.value)}
					placeholder={placeholder}
					startContent={<Search className="h-4 w-4 text-default-400" />}
					isClearable
					onClear={handleClear}
					className="flex-1"
				/>
				<Button type="submit" color="primary">
					{buttonText}
				</Button>
			</form>
		);
	}

	if (variant === "fullwidth") {
		return (
			<section className="py-8">
				<div className="container mx-auto px-4">
					<Card>
						<CardBody className="p-8">
							{showTitle && (
								<h2 className="text-2xl font-bold text-center mb-6">{title}</h2>
							)}
							<form
								onSubmit={handleSearch}
								className="flex gap-4 max-w-2xl mx-auto"
							>
								<Input
									value={searchValue}
									onChange={(e) => setSearchValue(e.target.value)}
									placeholder={placeholder}
									startContent={<Search className="h-5 w-5 text-default-400" />}
									isClearable
									onClear={handleClear}
									size="lg"
									className="flex-1"
								/>
								<Button
									type="submit"
									color="primary"
									size="lg"
									className="px-8"
								>
									{buttonText}
								</Button>
							</form>
						</CardBody>
					</Card>
				</div>
			</section>
		);
	}

	// Default variant
	return (
		<section className="py-6">
			<div className="container mx-auto px-4">
				{showTitle && <h2 className="text-xl font-semibold mb-4">{title}</h2>}
				<form onSubmit={handleSearch} className="flex gap-3 max-w-lg">
					<Input
						value={searchValue}
						onChange={(e) => setSearchValue(e.target.value)}
						placeholder={placeholder}
						startContent={<Search className="h-4 w-4 text-default-400" />}
						isClearable
						onClear={handleClear}
						className="flex-1"
					/>
					<Button type="submit" color="primary">
						{buttonText}
					</Button>
				</form>
			</div>
		</section>
	);
};

export default ShopSearchComponent;
