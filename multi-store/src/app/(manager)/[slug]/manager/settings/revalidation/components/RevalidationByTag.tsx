"use client";

import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Input } from "@heroui/input";
import { Spinner } from "@heroui/spinner";
import { Plus, RefreshCw, Tag } from "lucide-react";
import { useState } from "react";
import { triggerRevalidation } from "../actions/revalidationActions";
import type { SuggestionData, TenantData } from "../types";

interface RevalidationByTagProps {
	tenantData: TenantData;
	suggestions: SuggestionData;
	onRevalidationComplete: (result: {
		type: "tags" | "paths" | "preset";
		items: string[];
		status: "success" | "error" | "partial";
		message: string;
	}) => void;
}

export const RevalidationByTag = ({
	tenantData,
	suggestions,
	onRevalidationComplete,
}: RevalidationByTagProps) => {
	const [customTag, setCustomTag] = useState("");
	const [selectedTags, setSelectedTags] = useState<string[]>([]);
	const [isLoading, setIsLoading] = useState(false);

	// Generate common tag suggestions based on tenant data
	const getCommonTags = () => {
		const tags: Array<{ value: string; label: string; category: string }> = [];

		// Global tags
		tags.push(
			{
				value: "shop_global",
				label: "Global Shop Settings",
				category: "Global",
			},
			{
				value: "shop_products",
				label: "All Shop Products",
				category: "Global",
			},
			{ value: "products", label: "All Products", category: "Global" },
			{ value: "categories", label: "All Categories", category: "Global" },
			{ value: "brands", label: "All Brands", category: "Global" },
		);

		// Tenant-specific tags
		if (tenantData.domain) {
			tags.push(
				{
					value: `tenant_${tenantData.domain}`,
					label: `Tenant (${tenantData.domain})`,
					category: "Tenant",
				},
				{
					value: `shop_global_${tenantData.domain}`,
					label: `Shop Global (${tenantData.domain})`,
					category: "Tenant",
				},
				{
					value: `shop_products_${tenantData.domain}`,
					label: `Shop Products (${tenantData.domain})`,
					category: "Tenant",
				},
				{
					value: `products_${tenantData.domain}`,
					label: `Products (${tenantData.domain})`,
					category: "Tenant",
				},
			);
		}

		if (tenantData.slug && tenantData.slug !== tenantData.domain) {
			tags.push(
				{
					value: `tenant_${tenantData.slug}`,
					label: `Tenant (${tenantData.slug})`,
					category: "Tenant",
				},
				{
					value: `shop_global_${tenantData.slug}`,
					label: `Shop Global (${tenantData.slug})`,
					category: "Tenant",
				},
				{
					value: `shop_products_${tenantData.slug}`,
					label: `Shop Products (${tenantData.slug})`,
					category: "Tenant",
				},
				{
					value: `products_${tenantData.slug}`,
					label: `Products (${tenantData.slug})`,
					category: "Tenant",
				},
			);
		}

		// Product-specific tags
		suggestions.products.forEach((product) => {
			tags.push({
				value: `product_${product.slug}`,
				label: `Product: ${product.name}`,
				category: "Products",
			});
		});

		// Category tags
		suggestions.categories.forEach((category) => {
			tags.push({
				value: `products_category_${category.slug}`,
				label: `Category: ${category.name}`,
				category: "Categories",
			});
		});

		// Brand tags
		suggestions.brands.forEach((brand) => {
			tags.push({
				value: `products_brand_${brand.slug}`,
				label: `Brand: ${brand.name}`,
				category: "Brands",
			});
		});

		return tags;
	};

	const commonTags = getCommonTags();

	const handleAddCustomTag = () => {
		if (customTag.trim() && !selectedTags.includes(customTag.trim())) {
			setSelectedTags([...selectedTags, customTag.trim()]);
			setCustomTag("");
		}
	};

	const handleRemoveTag = (tagToRemove: string) => {
		setSelectedTags(selectedTags.filter((tag) => tag !== tagToRemove));
	};

	const handleQuickAddTag = (tag: string) => {
		if (!selectedTags.includes(tag)) {
			setSelectedTags([...selectedTags, tag]);
		}
	};

	const handleRevalidate = async () => {
		if (selectedTags.length === 0) return;

		setIsLoading(true);

		try {
			const result = await triggerRevalidation({
				tags: selectedTags,
				tenantId: tenantData.id,
			});

			onRevalidationComplete({
				type: "tags",
				items: selectedTags,
				status: result.success ? "success" : "error",
				message: result.message,
			});

			// Clear tags on success
			if (result.success) {
				setSelectedTags([]);
			}
		} catch (error) {
			onRevalidationComplete({
				type: "tags",
				items: selectedTags,
				status: "error",
				message: `Revalidation failed: ${error instanceof Error ? error.message : "Unknown error"}`,
			});
		} finally {
			setIsLoading(false);
		}
	};

	// Group tags by category
	const tagsByCategory = commonTags.reduce(
		(acc, tag) => {
			if (!acc[tag.category]) {
				acc[tag.category] = [];
			}
			acc[tag.category].push(tag);
			return acc;
		},
		{} as Record<string, typeof commonTags>,
	);

	return (
		<div className="space-y-6">
			<div className="flex items-center gap-2 mb-4">
				<Tag className="w-5 h-5 text-primary" />
				<h3 className="text-lg font-semibold">Revalidate by Cache Tags</h3>
			</div>

			{/* Selected Tags */}
			{selectedTags.length > 0 && (
				<Card>
					<CardBody>
						<h4 className="font-semibold mb-3">
							Selected Tags ({selectedTags.length})
						</h4>
						<div className="flex flex-wrap gap-2 mb-4">
							{selectedTags.map((tag) => (
								<Chip
									key={tag}
									onClose={() => handleRemoveTag(tag)}
									variant="flat"
									color="primary"
								>
									{tag}
								</Chip>
							))}
						</div>
						<Button
							color="primary"
							onPress={handleRevalidate}
							isDisabled={selectedTags.length === 0 || isLoading}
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
								: `Revalidate ${selectedTags.length} Tag${selectedTags.length !== 1 ? "s" : ""}`}
						</Button>
					</CardBody>
				</Card>
			)}

			{/* Add Custom Tag */}
			<Card>
				<CardBody>
					<h4 className="font-semibold mb-3">Add Custom Tag</h4>
					<div className="flex gap-2">
						<Input
							placeholder="Enter cache tag (e.g., product_example-slug)"
							value={customTag}
							onValueChange={setCustomTag}
							onKeyDown={(e) => {
								if (e.key === "Enter") {
									handleAddCustomTag();
								}
							}}
						/>
						<Button
							color="primary"
							variant="flat"
							onPress={handleAddCustomTag}
							isDisabled={!customTag.trim()}
							isIconOnly
						>
							<Plus className="w-4 h-4" />
						</Button>
					</div>
				</CardBody>
			</Card>

			{/* Common Tags by Category */}
			<div className="space-y-4">
				{Object.entries(tagsByCategory).map(([category, tags]) => (
					<Card key={category}>
						<CardBody>
							<h4 className="font-semibold mb-3">{category} Tags</h4>
							<div className="grid gap-2">
								{tags.map((tag) => (
									<div
										key={tag.value}
										className="flex items-center justify-between p-2 rounded-lg border hover:bg-muted/50 transition-colors"
									>
										<div>
											<p className="font-medium text-sm">{tag.label}</p>
											<p className="text-xs text-muted-foreground font-mono">
												{tag.value}
											</p>
										</div>
										<Button
											size="sm"
											color="primary"
											variant="flat"
											onPress={() => handleQuickAddTag(tag.value)}
											isDisabled={selectedTags.includes(tag.value)}
										>
											{selectedTags.includes(tag.value) ? "Added" : "Add"}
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
