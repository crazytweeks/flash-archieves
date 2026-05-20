"use client";

import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { ExternalLink, RefreshCw, Settings } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

interface CacheRevalidationCardProps {
	tenantSettings?: {
		multiHostEnabled: boolean;
		lastRevalidation?: Date;
		revalidationCount: number;
	};
}

export default function CacheRevalidationCard({
	tenantSettings = {
		multiHostEnabled: true,
		lastRevalidation: new Date(Date.now() - 1000 * 60 * 30), // 30 min ago
		revalidationCount: 24,
	},
}: CacheRevalidationCardProps) {
	const params = useParams();
	const slug = params.slug as string;

	const formatLastRevalidation = (date: Date) => {
		const now = new Date();
		const diff = now.getTime() - date.getTime();
		const minutes = Math.floor(diff / (1000 * 60));
		const hours = Math.floor(diff / (1000 * 60 * 60));

		if (minutes < 1) return "Just now";
		if (minutes < 60) return `${minutes}m ago`;
		if (hours < 24) return `${hours}h ago`;
		return date.toLocaleDateString();
	};

	return (
		<Card className="h-full">
			<CardHeader className="pb-3">
				<div className="flex items-center gap-3">
					<div className="p-2 rounded-lg bg-primary/10">
						<RefreshCw className="w-5 h-5 text-primary" />
					</div>
					<div>
						<h3 className="text-lg font-semibold text-foreground">
							Cache Revalidation
						</h3>
						<p className="text-sm text-muted-foreground">
							Manage cache invalidation and updates
						</p>
					</div>
				</div>
			</CardHeader>

			<CardBody className="space-y-4">
				{/* Status Overview */}
				<div className="space-y-3">
					<div className="flex items-center justify-between">
						<span className="text-sm font-medium">Multi-Host Status</span>
						<Chip
							size="sm"
							color={tenantSettings.multiHostEnabled ? "success" : "default"}
							variant="flat"
						>
							{tenantSettings.multiHostEnabled ? "Enabled" : "Local Only"}
						</Chip>
					</div>

					<div className="flex items-center justify-between">
						<span className="text-sm font-medium">Last Revalidation</span>
						<span className="text-sm text-muted-foreground">
							{tenantSettings.lastRevalidation
								? formatLastRevalidation(tenantSettings.lastRevalidation)
								: "Never"}
						</span>
					</div>

					<div className="flex items-center justify-between">
						<span className="text-sm font-medium">This Month</span>
						<Chip size="sm" variant="flat">
							{tenantSettings.revalidationCount} revalidations
						</Chip>
					</div>
				</div>

				{/* Quick Actions */}
				<div className="pt-3 border-t">
					<div className="flex gap-2">
						<Button
							as={Link}
							href={`/manager/settings/revalidation`}
							color="primary"
							variant="flat"
							size="sm"
							startContent={<Settings className="w-4 h-4" />}
							className="flex-1"
						>
							Manage Cache
						</Button>

						<Button
							as={Link}
							href={`/manager/settings/revalidation?tab=history`}
							color="default"
							variant="bordered"
							size="sm"
							startContent={<ExternalLink className="w-4 h-4" />}
							isIconOnly
						/>
					</div>
				</div>

				{/* Info */}
				<div className="pt-2 text-xs text-muted-foreground">
					Manually trigger cache invalidation for shop pages, products, and
					categories.
				</div>
			</CardBody>
		</Card>
	);
}
