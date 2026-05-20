"use client";

import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Input } from "@heroui/input";
import { Spinner } from "@heroui/spinner";
import { Plus, RefreshCw, Route } from "lucide-react";
import { useState } from "react";
import { triggerRevalidation } from "../actions/revalidationActions";
import type { SuggestionData, TenantData } from "../types";

interface RevalidationByPathProps {
	tenantData: TenantData;
	suggestions: SuggestionData;
	onRevalidationComplete: (result: {
		type: "tags" | "paths" | "preset";
		items: string[];
		status: "success" | "error" | "partial";
		message: string;
	}) => void;
}

export const RevalidationByPath = ({
	tenantData,
	suggestions,
	onRevalidationComplete,
}: RevalidationByPathProps) => {
	const [customPath, setCustomPath] = useState("");
	const [selectedPaths, setSelectedPaths] = useState<string[]>([]);
	const [isLoading, setIsLoading] = useState(false);

	// Generate common path suggestions based on tenant data
	const getCommonPaths = () => {
		const paths: Array<{ value: string; label: string; category: string }> = [];

		// Global paths
		paths.push(
			{ value: "/", label: "Home Page", category: "Global" },
			{ value: "/products", label: "Products Page", category: "Global" },
			{ value: "/categories", label: "Categories Page", category: "Global" },
			{ value: "/brands", label: "Brands Page", category: "Global" },
			{ value: "/search", label: "Search Page", category: "Global" },
		);

		// Product paths
		suggestions.products.forEach((product) => {
			paths.push({
				value: `/products/${product.slug}`,
				label: `Product: ${product.name}`,
				category: "Products",
			});
		});

		// Category paths
		suggestions.categories.forEach((category) => {
			paths.push({
				value: `/categories/${category.slug}`,
				label: `Category: ${category.name}`,
				category: "Categories",
			});
			paths.push({
				value: `/products/category/${category.slug}`,
				label: `Category Products: ${category.name}`,
				category: "Categories",
			});
		});

		// Brand paths
		suggestions.brands.forEach((brand) => {
			paths.push({
				value: `/brands/${brand.slug}`,
				label: `Brand: ${brand.name}`,
				category: "Brands",
			});
			paths.push({
				value: `/products/brand/${brand.slug}`,
				label: `Brand Products: ${brand.name}`,
				category: "Brands",
			});
		});

		// API paths
		paths.push(
			{ value: "/api/products", label: "Products API", category: "API" },
			{ value: "/api/categories", label: "Categories API", category: "API" },
			{ value: "/api/brands", label: "Brands API", category: "API" },
			{ value: "/api/search", label: "Search API", category: "API" },
		);

		return paths;
	};

	const commonPaths = getCommonPaths();

	const handleAddCustomPath = () => {
		const trimmedPath = customPath.trim();
		if (trimmedPath && !selectedPaths.includes(trimmedPath)) {
			// Ensure path starts with /
			const formattedPath = trimmedPath.startsWith("/")
				? trimmedPath
				: `/${trimmedPath}`;
			setSelectedPaths([...selectedPaths, formattedPath]);
			setCustomPath("");
		}
	};

	const handleRemovePath = (pathToRemove: string) => {
		setSelectedPaths(selectedPaths.filter((path) => path !== pathToRemove));
	};

	const handleQuickAddPath = (path: string) => {
		if (!selectedPaths.includes(path)) {
			setSelectedPaths([...selectedPaths, path]);
		}
	};

	const handleRevalidate = async () => {
		if (selectedPaths.length === 0) return;

		setIsLoading(true);

		try {
			const result = await triggerRevalidation({
				paths: selectedPaths,
				tenantId: tenantData.id,
			});

			onRevalidationComplete({
				type: "paths",
				items: selectedPaths,
				status: result.success ? "success" : "error",
				message: result.message,
			});

			// Clear paths on success
			if (result.success) {
				setSelectedPaths([]);
			}
		} catch (error) {
			onRevalidationComplete({
				type: "paths",
				items: selectedPaths,
				status: "error",
				message: `Revalidation failed: ${error instanceof Error ? error.message : "Unknown error"}`,
			});
		} finally {
			setIsLoading(false);
		}
	};

	// Group paths by category
	const pathsByCategory = commonPaths.reduce(
		(acc, path) => {
			if (!acc[path.category]) {
				acc[path.category] = [];
			}
			acc[path.category].push(path);
			return acc;
		},
		{} as Record<string, typeof commonPaths>,
	);

	return (
		<div className="space-y-6">
			<div className="flex items-center gap-2 mb-4">
				<Route className="w-5 h-5 text-primary" />
				<h3 className="text-lg font-semibold">Revalidate by Paths</h3>
			</div>

			{/* Selected Paths */}
			{selectedPaths.length > 0 && (
				<Card>
					<CardBody>
						<h4 className="font-semibold mb-3">
							Selected Paths ({selectedPaths.length})
						</h4>
						<div className="flex flex-wrap gap-2 mb-4">
							{selectedPaths.map((path) => (
								<Chip
									key={path}
									onClose={() => handleRemovePath(path)}
									variant="flat"
									color="primary"
								>
									{path}
								</Chip>
							))}
						</div>
						<Button
							color="primary"
							onPress={handleRevalidate}
							isDisabled={selectedPaths.length === 0 || isLoading}
							startContent={
								isLoading ? (
									<Spinner size="sm" />
								) : (
									<RefreshCw className="w-4 h-4" />
								)
							}
						>
							{isLoading
								? "Revalidating..."
								: `Revalidate ${selectedPaths.length} Path${selectedPaths.length !== 1 ? "s" : ""}`}
						</Button>
					</CardBody>
				</Card>
			)}

			{/* Add Custom Path */}
			<Card>
				<CardBody>
					<h4 className="font-semibold mb-3">Add Custom Path</h4>
					<div className="flex gap-2">
						<Input
							placeholder="Enter path (e.g., /products/example-product)"
							value={customPath}
							onValueChange={setCustomPath}
							onKeyDown={(e) => {
								if (e.key === "Enter") {
									handleAddCustomPath();
								}
							}}
							startContent={
								!customPath.startsWith("/") && customPath.length > 0 ? (
									<span className="text-muted-foreground">/</span>
								) : null
							}
						/>
						<Button
							color="primary"
							variant="flat"
							onPress={handleAddCustomPath}
							isDisabled={!customPath.trim()}
							isIconOnly
						>
							<Plus className="w-4 h-4" />
						</Button>
					</div>
					<p className="text-xs text-muted-foreground mt-2">
						Paths should start with / (e.g., /products/my-product)
					</p>
				</CardBody>
			</Card>

			{/* Common Paths by Category */}
			<div className="space-y-4">
				{Object.entries(pathsByCategory).map(([category, paths]) => (
					<Card key={category}>
						<CardBody>
							<h4 className="font-semibold mb-3">{category} Paths</h4>
							<div className="grid gap-2">
								{paths.map((path) => (
									<div
										key={path.value}
										className="flex items-center justify-between p-2 rounded-lg border hover:bg-muted/50 transition-colors"
									>
										<div>
											<p className="font-medium text-sm">{path.label}</p>
											<p className="text-xs text-muted-foreground font-mono">
												{path.value}
											</p>
										</div>
										<Button
											size="sm"
											color="primary"
											variant="flat"
											onPress={() => handleQuickAddPath(path.value)}
											isDisabled={selectedPaths.includes(path.value)}
										>
											{selectedPaths.includes(path.value) ? "Added" : "Add"}
										</Button>
									</div>
								))}
							</div>
						</CardBody>
					</Card>
				))}
			</div>
		</div>
	);
};
