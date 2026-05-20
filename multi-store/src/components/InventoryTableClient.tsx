"use client";

import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Input } from "@heroui/input";
import { useDisclosure } from "@heroui/modal";
import { Select, SelectItem } from "@heroui/select";
import {
	Table,
	TableBody,
	TableCell,
	TableColumn,
	TableHeader,
	TableRow,
} from "@heroui/table";
import {
	AlertTriangle,
	Filter,
	Package,
	Plus,
	Search,
	TrendingDown,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import EditInventoryModal from "@/components/modals/EditInventoryModal";
import type {
	Item,
	ItemBrand,
	ItemCategory,
	Location,
	Warehouse,
} from "@/payload-types";
import { Media } from "./Media";

interface InventoryItem extends Item {
	currentStock?: number;
	stockStatus?: "in-stock" | "low-stock" | "out-of-stock";
	unitPrice?: number;
}

interface InventoryTableClientProps {
	initialItems: InventoryItem[];
	warehouses: Warehouse[];
	locations: Location[];
	categories: ItemCategory[];
	brands: ItemBrand[];
}

export default function InventoryTableClient({
	initialItems,
	categories,
}: InventoryTableClientProps) {
	const { isOpen, onOpen, onClose } = useDisclosure();
	const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
	const [searchTerm, setSearchTerm] = useState("");
	const [selectedCategory, setSelectedCategory] = useState<string>("all");
	const [selectedStatus, setSelectedStatus] = useState<string>("all");

	const handleEditItem = (item: InventoryItem) => {
		setSelectedItem(item);
		onOpen();
	};

	// Filter items based on search and filters
	const filteredItems = useMemo(() => {
		return initialItems.filter((item) => {
			const matchesSearch =
				item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
				item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
				(item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ??
					false);

			const matchesCategory =
				selectedCategory === "all" ||
				(typeof item.category === "object" &&
					item.category?.id === selectedCategory) ||
				item.category === selectedCategory;

			const matchesStatus =
				selectedStatus === "all" || item.stockStatus === selectedStatus;

			return matchesSearch && matchesCategory && matchesStatus;
		});
	}, [initialItems, searchTerm, selectedCategory, selectedStatus]);

	const getStatusColor = (status: string) => {
		switch (status) {
			case "in-stock":
				return "success";
			case "low-stock":
				return "warning";
			case "out-of-stock":
				return "danger";
			default:
				return "default";
		}
	};

	const getStatusIcon = (status: string) => {
		switch (status) {
			case "low-stock":
				return <TrendingDown className="h-3 w-3" />;
			case "out-of-stock":
				return <AlertTriangle className="h-3 w-3" />;
			default:
				return null;
		}
	};

	// Calculate stats
	const totalValue = filteredItems.reduce(
		(sum, item) => sum + (item.currentStock || 0) * (item.unitPrice || 0),
		0,
	);

	const lowStockItems = filteredItems.filter(
		(item) => item.stockStatus === "low-stock",
	);
	const outOfStockItems = filteredItems.filter(
		(item) => item.stockStatus === "out-of-stock",
	);

	return (
		<div className="space-y-6">
			{/* Stats */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-6">
				<Card>
					<CardBody className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-default-500">Total Items</p>
								<p className="text-2xl font-bold text-foreground">
									{filteredItems.length}
								</p>
							</div>
							<Package className="h-8 w-8 text-primary" />
						</div>
					</CardBody>
				</Card>

				<Card>
					<CardBody className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-default-500">Total Value</p>
								<p className="text-2xl font-bold text-foreground">
									${totalValue.toFixed(2)}
								</p>
							</div>
							<div className="h-8 w-8 bg-success/20 rounded-lg flex items-center justify-center">
								<span className="text-success font-bold">$</span>
							</div>
						</div>
					</CardBody>
				</Card>

				<Card>
					<CardBody className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-default-500">Low Stock</p>
								<p className="text-2xl font-bold text-warning">
									{lowStockItems.length}
								</p>
							</div>
							<TrendingDown className="h-8 w-8 text-warning" />
						</div>
					</CardBody>
				</Card>

				<Card>
					<CardBody className="p-4">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm text-default-500">Out of Stock</p>
								<p className="text-2xl font-bold text-danger">
									{outOfStockItems.length}
								</p>
							</div>
							<AlertTriangle className="h-8 w-8 text-danger" />
						</div>
					</CardBody>
				</Card>
			</div>

			{/* Filters */}
			<Card>
				<CardBody className="p-4">
					<div className="flex flex-col md:flex-row gap-4">
						<div className="flex-1">
							<Input
								placeholder="Search items..."
								startContent={<Search className="h-4 w-4 text-default-400" />}
								classNames={{
									inputWrapper: "bg-default-100",
								}}
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
							/>
						</div>
						<div className="flex gap-4">
							<Select
								placeholder="Category"
								className="w-48"
								startContent={<Filter className="h-4 w-4" />}
								selectedKeys={
									selectedCategory !== "all" ? [selectedCategory] : []
								}
								onSelectionChange={(keys) => {
									const selected = Array.from(keys)[0] as string;
									setSelectedCategory(selected || "all");
								}}
							>
								<>
									<SelectItem key="all">All Categories</SelectItem>
									{categories.map(({ id, name, image }) => (
										<SelectItem key={id}>
											<span>
												{name}
												<Media resource={image} size="max-width: 12px" />
											</span>
										</SelectItem>
									))}
								</>
							</Select>
							<Select
								placeholder="Status"
								className="w-48"
								selectedKeys={selectedStatus !== "all" ? [selectedStatus] : []}
								onSelectionChange={(keys) => {
									const selected = Array.from(keys)[0] as string;
									setSelectedStatus(selected || "all");
								}}
							>
								<SelectItem key="all">All Status</SelectItem>
								<SelectItem key="in-stock">In Stock</SelectItem>
								<SelectItem key="low-stock">Low Stock</SelectItem>
								<SelectItem key="out-of-stock">Out of Stock</SelectItem>
							</Select>
						</div>
					</div>
				</CardBody>
			</Card>

			{/* Inventory Table */}
			<Card>
				<CardHeader className="flex justify-between items-center">
					<h2 className="text-xl font-semibold">Inventory Items</h2>
					<Button
						as={Link}
						href="/manager/inventory/new"
						color="primary"
						startContent={<Plus className="h-4 w-4" />}
					>
						Add Item
					</Button>
				</CardHeader>
				<CardBody className="pt-0">
					{filteredItems.length > 0 ? (
						<Table aria-label="Inventory items table">
							<TableHeader>
								<TableColumn>Item</TableColumn>
								<TableColumn>SKU</TableColumn>
								<TableColumn>Category</TableColumn>
								<TableColumn>Unit Price</TableColumn>
								<TableColumn>Status</TableColumn>
								<TableColumn>Actions</TableColumn>
							</TableHeader>
							<TableBody>
								{filteredItems.map((item) => (
									<TableRow key={item.id}>
										<TableCell>
											<div>
												<p className="font-medium text-foreground">
													{item.name}
												</p>
												{item.description && (
													<p className="text-sm text-default-500 line-clamp-1">
														{item.description}
													</p>
												)}
											</div>
										</TableCell>
										<TableCell>
											<span className="font-mono text-sm">{item.sku}</span>
										</TableCell>
										<TableCell>
											<Chip size="sm" variant="flat" color="secondary">
												{typeof item.category === "object"
													? item.category?.name
													: item.category || "Uncategorized"}
											</Chip>
										</TableCell>

										<TableCell>
											<span className="font-medium">
												${(item.unitPrice || 0).toFixed(2)}
											</span>
										</TableCell>
										<TableCell>
											<Chip
												size="sm"
												color={getStatusColor(item.stockStatus || "in-stock")}
												variant="flat"
												startContent={getStatusIcon(
													item.stockStatus || "in-stock",
												)}
											>
												{item.stockStatus || "in-stock"}
											</Chip>
										</TableCell>
										<TableCell>
											<div className="flex gap-2">
												<Button
													size="sm"
													variant="light"
													onPress={() => handleEditItem(item)}
												>
													Edit
												</Button>
												{item.stockStatus !== "in-stock" && (
													<Button size="sm" color="primary" variant="flat">
														Restock
													</Button>
												)}
											</div>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					) : (
						<div className="text-center py-12">
							<Package className="h-16 w-16 mx-auto mb-4 opacity-50" />
							<h3 className="text-lg font-semibold text-foreground mb-2">
								No Inventory Items Found
							</h3>
							<p className="text-default-500 mb-6">
								{searchTerm ||
								selectedCategory !== "all" ||
								selectedStatus !== "all"
									? "No items match your current filters"
									: "Get started by adding your first inventory item"}
							</p>
							<Button
								as={Link}
								href="/manager/inventory/new"
								color="primary"
								startContent={<Plus className="h-4 w-4" />}
							>
								Add Item
							</Button>
						</div>
					)}
				</CardBody>
			</Card>

			{/* Edit Inventory Modal */}
			{selectedItem && (
				<EditInventoryModal
					isOpen={isOpen}
					onClose={onClose}
					item={selectedItem}
					categories={categories?.map((c) => {
						return {
							key: c.id,
							value: (
								<span>
									{c.name}
									<Media resource={c.image} />
								</span>
							),
						};
					})}
				/>
			)}
		</div>
	);
}
