"use client";

import { Card, CardBody } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Pagination } from "@heroui/pagination";
import { Spinner } from "@heroui/spinner";
import {
	AlertCircle,
	CheckCircle,
	Clock,
	RefreshCw,
	Route,
	Tag,
	XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { TenantData } from "../types";

interface RevalidationHistoryItem {
	id: string;
	type: "tags" | "paths" | "preset";
	items: string[];
	status: "success" | "error" | "partial" | "pending";
	message: string;
	timestamp: Date;
	duration?: number; // in milliseconds
	presetName?: string;
}

interface RevalidationHistoryProps {
	tenantData: TenantData;
	newRevalidation?: {
		type: "tags" | "paths" | "preset";
		items: string[];
		status: "success" | "error" | "partial";
		message: string;
		presetName?: string;
	} | null;
}

export const RevalidationHistory = ({
	tenantData,
	newRevalidation,
}: RevalidationHistoryProps) => {
	const [history, setHistory] = useState<RevalidationHistoryItem[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [currentPage, setCurrentPage] = useState(1);
	const itemsPerPage = 10;

	// Mock data for demonstration - in real app this would come from API
	useEffect(() => {
		// Simulate loading history
		const mockHistory: RevalidationHistoryItem[] = [
			{
				id: "1",
				type: "preset",
				items: ["/", "/products"],
				status: "success",
				message: "Successfully revalidated shop pages",
				timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
				duration: 2150,
				presetName: "Full Shop",
			},
			{
				id: "2",
				type: "tags",
				items: ["products", "categories"],
				status: "success",
				message: "Cache tags revalidated successfully",
				timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
				duration: 1820,
			},
			{
				id: "3",
				type: "paths",
				items: ["/products/example-product"],
				status: "error",
				message: "Failed to revalidate: Network timeout",
				timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 hours ago
			},
			{
				id: "4",
				type: "preset",
				items: [
					`products_${tenantData.domain}`,
					`categories_${tenantData.domain}`,
				],
				status: "partial",
				message: "Some items failed to revalidate",
				timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8), // 8 hours ago
				duration: 3200,
				presetName: "Tenant Products",
			},
		];

		setTimeout(() => {
			setHistory(mockHistory);
			setIsLoading(false);
		}, 1000);
	}, [tenantData.domain]);

	// Add new revalidation to history when it occurs
	useEffect(() => {
		if (newRevalidation) {
			const newItem: RevalidationHistoryItem = {
				id: Date.now().toString(),
				...newRevalidation,
				timestamp: new Date(),
				duration: Math.floor(Math.random() * 3000) + 1000, // Mock duration
			};

			setHistory((prev) => [newItem, ...prev]);
		}
	}, [newRevalidation]);

	const getStatusIcon = (status: RevalidationHistoryItem["status"]) => {
		switch (status) {
			case "success":
				return <CheckCircle className="w-4 h-4 text-success" />;
			case "error":
				return <XCircle className="w-4 h-4 text-danger" />;
			case "partial":
				return <AlertCircle className="w-4 h-4 text-warning" />;
			case "pending":
				return <Spinner size="sm" />;
		}
	};

	const getStatusColor = (status: RevalidationHistoryItem["status"]) => {
		switch (status) {
			case "success":
				return "success";
			case "error":
				return "danger";
			case "partial":
				return "warning";
			case "pending":
				return "primary";
		}
	};

	const getTypeIcon = (type: RevalidationHistoryItem["type"]) => {
		switch (type) {
			case "tags":
				return <Tag className="w-4 h-4" />;
			case "paths":
				return <Route className="w-4 h-4" />;
			case "preset":
				return <RefreshCw className="w-4 h-4" />;
		}
	};

	const formatTimestamp = (timestamp: Date) => {
		const now = new Date();
		const diff = now.getTime() - timestamp.getTime();
		const minutes = Math.floor(diff / (1000 * 60));
		const hours = Math.floor(diff / (1000 * 60 * 60));
		const days = Math.floor(diff / (1000 * 60 * 60 * 24));

		if (minutes < 1) return "Just now";
		if (minutes < 60) return `${minutes}m ago`;
		if (hours < 24) return `${hours}h ago`;
		return `${days}d ago`;
	};

	const formatDuration = (duration: number) => {
		if (duration < 1000) return `${duration}ms`;
		return `${(duration / 1000).toFixed(1)}s`;
	};

	// Pagination
	const totalPages = Math.ceil(history.length / itemsPerPage);
	const startIndex = (currentPage - 1) * itemsPerPage;
	const endIndex = startIndex + itemsPerPage;
	const currentItems = history.slice(startIndex, endIndex);

	if (isLoading) {
		return (
			<Card>
				<CardBody>
					<div className="flex items-center justify-center p-8">
						<Spinner size="lg" />
						<span className="ml-2">Loading revalidation history...</span>
					</div>
				</CardBody>
			</Card>
		);
	}

	return (
		<div className="space-y-6">
			<div className="flex items-center gap-2 mb-4">
				<Clock className="w-5 h-5 text-primary" />
				<h3 className="text-lg font-semibold">Revalidation History</h3>
				{history.length > 0 && (
					<Chip size="sm" variant="flat">
						{history.length} total
					</Chip>
				)}
			</div>

			{history.length === 0 ? (
				<Card>
					<CardBody>
						<div className="text-center p-8">
							<Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
							<h4 className="font-semibold mb-2">No revalidation history</h4>
							<p className="text-muted-foreground">
								Revalidation history will appear here after you trigger cache
								updates.
							</p>
						</div>
					</CardBody>
				</Card>
			) : (
				<>
					<div className="space-y-3">
						{currentItems.map((item) => (
							<Card key={item.id}>
								<CardBody>
									<div className="flex items-start gap-3">
										<div className="flex-shrink-0 mt-1">
											{getStatusIcon(item.status)}
										</div>

										<div className="flex-1 min-w-0">
											<div className="flex items-center gap-2 mb-2">
												{getTypeIcon(item.type)}
												<span className="font-medium text-sm">
													{item.presetName ||
														(item.type === "tags"
															? "Cache Tags"
															: item.type === "paths"
																? "Paths"
																: "Preset")}
												</span>
												<Chip
													size="sm"
													variant="flat"
													color={getStatusColor(item.status)}
												>
													{item.status}
												</Chip>
												<span className="text-xs text-muted-foreground">
													{formatTimestamp(item.timestamp)}
												</span>
												{item.duration && (
													<span className="text-xs text-muted-foreground">
														• {formatDuration(item.duration)}
													</span>
												)}
											</div>

											<p className="text-sm text-muted-foreground mb-2">
												{item.message}
											</p>

											<div className="flex flex-wrap gap-1">
												{item.items.slice(0, 5).map((itemName) => (
													<Chip
														key={itemName}
														size="sm"
														variant="bordered"
														className="font-mono text-xs"
													>
														{itemName}
													</Chip>
												))}
												{item.items.length > 5 && (
													<Chip
														size="sm"
														variant="bordered"
														className="text-xs"
													>
														+{item.items.length - 5} more
													</Chip>
												)}
											</div>
										</div>
									</div>
								</CardBody>
							</Card>
						))}
					</div>

					{totalPages > 1 && (
						<div className="flex justify-center">
							<Pagination
								total={totalPages}
								page={currentPage}
								onChange={setCurrentPage}
								showControls
								showShadow
							/>
						</div>
					)}
				</>
			)}
		</div>
	);
};
