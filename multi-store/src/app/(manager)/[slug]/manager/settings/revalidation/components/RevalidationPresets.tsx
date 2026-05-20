"use client";

import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Spinner } from "@heroui/spinner";
import { Globe, Package, RefreshCw, Store, Zap } from "lucide-react";
import { useState } from "react";
import {
	triggerPresetRevalidation,
	triggerRevalidation,
} from "../actions/revalidationActions";
import type { TenantData } from "../types";

interface RevalidationPresetsProps {
	tenantData: TenantData;
	onRevalidationComplete: (result: {
		type: "tags" | "paths" | "preset";
		items: string[];
		status: "success" | "error" | "partial";
		message: string;
	}) => void;
}

const presets = [
	{
		id: "shop_all",
		title: "All Shop Pages",
		description: "Revalidate all shop and product pages",
		icon: Store,
		color: "primary" as const,
		getTags: (tenant: TenantData) => {
			const tags = ["shop_global", "shop_products", "products"];
			if (tenant.domain) {
				tags.push(
					`shop_global_${tenant.domain}`,
					`shop_products_${tenant.domain}`,
					`products_${tenant.domain}`,
					`tenant_${tenant.domain}`,
				);
			}
			if (tenant.slug && tenant.slug !== tenant.domain) {
				tags.push(
					`shop_global_${tenant.slug}`,
					`shop_products_${tenant.slug}`,
					`products_${tenant.slug}`,
					`tenant_${tenant.slug}`,
				);
			}
			return tags;
		},
		getPaths: (tenant: TenantData) => {
			const paths = ["/shop", "/shop/[item]"];
			if (tenant.domain) {
				paths.push(`/${tenant.domain}/shop`, `/${tenant.domain}/shop/[item]`);
			}
			if (tenant.slug && tenant.slug !== tenant.domain) {
				paths.push(`/${tenant.slug}/shop`, `/${tenant.slug}/shop/[item]`);
			}
			return paths;
		},
	},
	{
		id: "tenant_all",
		title: "All Tenant Pages",
		description: "Revalidate all pages for this tenant",
		icon: Globe,
		color: "secondary" as const,
		getTags: (tenant: TenantData) => {
			const tags: string[] = [];
			if (tenant.domain) {
				tags.push(
					`tenant_${tenant.domain}`,
					`shop_global_${tenant.domain}`,
					`shop_products_${tenant.domain}`,
					`products_${tenant.domain}`,
					`tenant_settings_${tenant.domain}`,
				);
			}
			if (tenant.slug && tenant.slug !== tenant.domain) {
				tags.push(
					`tenant_${tenant.slug}`,
					`shop_global_${tenant.slug}`,
					`shop_products_${tenant.slug}`,
					`products_${tenant.slug}`,
					`tenant_settings_${tenant.slug}`,
				);
			}
			return tags;
		},
		getPaths: (tenant: TenantData) => {
			const paths: string[] = [];
			if (tenant.domain) {
				paths.push(`/${tenant.domain}`);
			}
			if (tenant.slug && tenant.slug !== tenant.domain) {
				paths.push(`/${tenant.slug}`);
			}
			return paths;
		},
	},
	{
		id: "products_only",
		title: "All Products",
		description: "Revalidate product listings and details",
		icon: Package,
		color: "success" as const,
		getTags: (tenant: TenantData) => {
			const tags = ["products", "shop_products"];
			if (tenant.domain) {
				tags.push(
					`products_${tenant.domain}`,
					`shop_products_${tenant.domain}`,
				);
			}
			if (tenant.slug && tenant.slug !== tenant.domain) {
				tags.push(`products_${tenant.slug}`, `shop_products_${tenant.slug}`);
			}
			return tags;
		},
		getPaths: (tenant: TenantData) => {
			const paths = ["/shop"];
			if (tenant.domain) {
				paths.push(`/${tenant.domain}/shop`);
			}
			if (tenant.slug && tenant.slug !== tenant.domain) {
				paths.push(`/${tenant.slug}/shop`);
			}
			return paths;
		},
	},
];

export const RevalidationPresets = ({
	tenantData,
	onRevalidationComplete,
}: RevalidationPresetsProps) => {
	const [loadingPresets, setLoadingPresets] = useState<Set<string>>(new Set());

	const handlePresetRevalidation = async (presetId: string) => {
		const preset = presets.find((p) => p.id === presetId);
		if (!preset) return;

		setLoadingPresets((prev) => new Set([...prev, presetId]));

		try {
			let result: Awaited<ReturnType<typeof triggerRevalidation>>;

			// Use specialized preset functions for common patterns
			if (presetId === "shop_all") {
				result = await triggerPresetRevalidation("shop", tenantData);
			} else if (presetId === "tenant_products") {
				result = await triggerPresetRevalidation("products", tenantData);
			} else {
				// Fall back to manual tag/path revalidation for custom presets
				const tags = preset.getTags(tenantData);
				const paths = preset.getPaths(tenantData);

				result = await triggerRevalidation({
					tags,
					paths,
					tenantId: tenantData.id,
				});
			}

			onRevalidationComplete({
				type: "preset",
				items: result.success ? ["Preset executed successfully"] : [],
				status: result.success ? "success" : "error",
				message: result.message,
			});
		} catch (error) {
			onRevalidationComplete({
				type: "preset",
				items: [],
				status: "error",
				message: `Failed to execute ${preset.title}: ${error instanceof Error ? error.message : "Unknown error"}`,
			});
		} finally {
			setLoadingPresets((prev) => {
				const newSet = new Set(prev);
				newSet.delete(presetId);
				return newSet;
			});
		}
	};

	return (
		<div className="space-y-4">
			<div className="flex items-center gap-2 mb-4">
				<Zap className="w-5 h-5 text-warning" />
				<h3 className="text-lg font-semibold">Quick Revalidation Actions</h3>
			</div>

			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
				{presets.map((preset) => {
					const IconComponent = preset.icon;
					const isLoading = loadingPresets.has(preset.id);

					return (
						<Card key={preset.id} className="hover:shadow-md transition-shadow">
							<CardHeader className="pb-3">
								<div className="flex items-center gap-3">
									<div className={`p-2 rounded-lg bg-${preset.color}/10`}>
										<IconComponent className={`w-5 h-5 text-${preset.color}`} />
									</div>
									<div>
										<h4 className="font-semibold text-foreground">
											{preset.title}
										</h4>
									</div>
								</div>
							</CardHeader>
							<CardBody className="pt-0">
								<p className="text-sm text-muted-foreground mb-4">
									{preset.description}
								</p>

								<Button
									color={preset.color}
									variant="flat"
									onPress={() => handlePresetRevalidation(preset.id)}
									isDisabled={isLoading}
									className="w-full"
									startContent={
										isLoading ? (
											<Spinner size="sm" />
										) : (
											<RefreshCw className="w-4 h-4" />
										)
									}
								>
									{isLoading ? "Revalidating..." : "Revalidate"}
								</Button>
							</CardBody>
						</Card>
					);
				})}
			</div>
		</div>
	);
};
