"use client";

import { Button } from "@heroui/button";
import { Input, Textarea } from "@heroui/input";
import {
	Modal,
	ModalBody,
	ModalContent,
	ModalFooter,
	ModalHeader,
} from "@heroui/modal";
import { Select, SelectItem } from "@heroui/select";
import { Switch } from "@heroui/switch";
import { addToast } from "@heroui/toast";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Item } from "@/payload-types";

interface InventoryItem extends Item {
	currentStock?: number;
	stockStatus?: "in-stock" | "low-stock" | "out-of-stock";
	unitPrice?: number;
	quantity?: number;
	minStock?: number;
	status?: string;
	supplier?: string;
	location?: string;
	barcode?: string;
	reorderPoint?: number;
	maxStock?: number;
}

interface EditInventoryModalProps {
	isOpen: boolean;
	onClose: () => void;
	item: InventoryItem | null;
	categories: Array<{
		key: string;
		value: string | React.ReactElement;
	}>;
}

const statuses = [
	{ key: "in-stock", label: "In Stock" },
	{ key: "low-stock", label: "Low Stock" },
	{ key: "out-of-stock", label: "Out of Stock" },
	{ key: "discontinued", label: "Discontinued" },
];

export default function EditInventoryModal({
	isOpen,
	onClose,
	item,
	categories,
}: EditInventoryModalProps) {
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);

	const [formData, setFormData] = useState<InventoryItem>(() => ({
		id: item?.id || "",
		name: item?.name || "",
		sku: item?.sku || "",

		description: item?.description || "",
		brand: item?.brand || null,
		category: item?.category || null,
		tags: item?.tags || [],
		uom: item?.uom || null,
		isActive: item?.isActive ?? true,
		notes: item?.notes || "",
		updatedAt: item?.updatedAt || new Date().toISOString(),
		createdAt: item?.createdAt || new Date().toISOString(),
		deletedAt: item?.deletedAt || null,
		_status: item?._status || "published",
		// Custom inventory fields
		quantity: item?.quantity || 0,
		minStock: item?.minStock || 0,
		unitPrice: item?.unitPrice || 0,
		supplier: item?.supplier || "",
		status: item?.status || "in-stock",
		barcode: item?.barcode || "",
		reorderPoint: item?.reorderPoint || 0,
		maxStock: item?.maxStock || 0,
		currentStock: item?.currentStock || 0,
		stockStatus:
			(item?.stockStatus as "in-stock" | "low-stock" | "out-of-stock") ||
			"in-stock",
	}));

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);

		try {
			const endpoint = `/api/inventory/${item?.id}`;

			const response = await fetch(endpoint, {
				method: "PUT",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(formData),
			});

			if (!response.ok) {
				throw new Error("Failed to update inventory item");
			}

			addToast({
				title: "Inventory Updated",
				description: "Inventory item has been updated successfully.",
				color: "success",
			});

			router.refresh();
			onClose();
		} catch (error) {
			console.error("Error updating inventory item:", error);
			addToast({
				title: "Error",
				description: "Failed to update inventory item. Please try again.",
				color: "danger",
			});
		} finally {
			setIsLoading(false);
		}
	};

	const handleInputChange = (
		field: keyof InventoryItem,
		value: string | number | boolean,
	) => {
		setFormData((prev) => ({
			...prev,
			[field]: value,
		}));
	};

	const handleDimensionChange = (
		dimension: "length" | "width" | "height",
		value: number,
	) => {
		setFormData((prev) => ({
			...prev,
			dimensions: {
				...prev.dimensions,
				[dimension]: value,
			},
		}));
	};

	if (!item) return null;

	return (
		<Modal isOpen={isOpen} onClose={onClose} size="5xl" scrollBehavior="inside">
			<ModalContent>
				<form onSubmit={handleSubmit}>
					<ModalHeader>
						<h3 className="text-xl font-semibold">Edit Inventory Item</h3>
					</ModalHeader>
					<ModalBody>
						<div className="space-y-6">
							{/* Basic Information */}
							<div className="space-y-4">
								<h4 className="text-lg font-medium text-foreground">
									Basic Information
								</h4>

								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<Input
										label="Item Name"
										value={formData.name}
										onChange={(e) => handleInputChange("name", e.target.value)}
										isRequired
									/>
									<Input
										label="SKU"
										value={formData.sku}
										onChange={(e) => handleInputChange("sku", e.target.value)}
										isRequired
									/>
								</div>

								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<Select
										label="Category"
										selectedKeys={
											formData.category
												? [
														typeof formData.category === "string"
															? formData.category
															: formData.category.id,
													]
												: []
										}
										onSelectionChange={(keys) =>
											handleInputChange(
												"category",
												Array.from(keys)[0] as string,
											)
										}
										isRequired
									>
										{categories.map((category) => (
											<SelectItem key={category.key}>
												{category.value}
											</SelectItem>
										))}
									</Select>

									<Select
										label="Status"
										selectedKeys={formData.status ? [formData.status] : []}
										onSelectionChange={(keys) =>
											handleInputChange("status", Array.from(keys)[0] as string)
										}
										isRequired
									>
										{statuses.map((status) => (
											<SelectItem key={status.key}>{status.label}</SelectItem>
										))}
									</Select>
								</div>

								<Textarea
									label="Description"
									value={formData.description || ""}
									onChange={(e) =>
										handleInputChange("description", e.target.value)
									}
									minRows={3}
								/>
							</div>

							{/* Inventory Details */}
							<div className="space-y-4">
								<h4 className="text-lg font-medium text-foreground">
									Inventory Details
								</h4>

								<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
									<Input
										type="number"
										label="Current Quantity"
										value={(formData.quantity || 0).toString()}
										onChange={(e) =>
											handleInputChange(
												"quantity",
												parseInt(e.target.value) || 0,
											)
										}
										isRequired
									/>
									<Input
										type="number"
										label="Minimum Stock"
										value={(formData.minStock || 0).toString()}
										onChange={(e) =>
											handleInputChange(
												"minStock",
												parseInt(e.target.value) || 0,
											)
										}
									/>
									<Input
										type="number"
										label="Maximum Stock"
										value={formData?.maxStock?.toString()}
										onChange={(e) =>
											handleInputChange(
												"maxStock",
												parseInt(e.target.value) || 0,
											)
										}
									/>
								</div>

								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<Input
										type="number"
										step="0.01"
										label="Unit Price ($)"
										value={(formData.unitPrice || 0).toString()}
										onChange={(e) =>
											handleInputChange(
												"unitPrice",
												parseFloat(e.target.value) || 0,
											)
										}
										isRequired
									/>
									<Input
										type="number"
										label="Reorder Point"
										value={formData?.reorderPoint?.toString()}
										onChange={(e) =>
											handleInputChange(
												"reorderPoint",
												parseInt(e.target.value) || 0,
											)
										}
									/>
								</div>

								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									<Input
										label="Supplier"
										value={formData.supplier}
										onChange={(e) =>
											handleInputChange("supplier", e.target.value)
										}
									/>
									<Input
										label="Storage Location"
										value={formData.location}
										onChange={(e) =>
											handleInputChange("location", e.target.value)
										}
									/>
								</div>
							</div>

							{/* Physical Properties */}
							<div className="space-y-4">
								<h4 className="text-lg font-medium text-foreground">
									Physical Properties
								</h4>

								<div className="grid grid-cols-1 gap-4">
									<Input
										label="Barcode"
										value={formData.barcode}
										onChange={(e) =>
											handleInputChange("barcode", e.target.value)
										}
									/>
								</div>

								<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
									<Input
										type="number"
										step="0.01"
										label="Length (cm)"
										value={formData.dimensions?.length?.toString() || ""}
										onChange={(e) =>
											handleDimensionChange(
												"length",
												parseFloat(e.target.value) || 0,
											)
										}
									/>
									<Input
										type="number"
										step="0.01"
										label="Width (cm)"
										value={formData.dimensions?.width?.toString() || ""}
										onChange={(e) =>
											handleDimensionChange(
												"width",
												parseFloat(e.target.value) || 0,
											)
										}
									/>
									<Input
										type="number"
										step="0.01"
										label="Height (cm)"
										value={formData.dimensions?.height?.toString() || ""}
										onChange={(e) =>
											handleDimensionChange(
												"height",
												parseFloat(e.target.value) || 0,
											)
										}
									/>
								</div>
							</div>

							{/* Settings */}
							<div className="space-y-4">
								<h4 className="text-lg font-medium text-foreground">
									Settings
								</h4>
								<Switch
									isSelected={Boolean(formData.isActive)}
									onValueChange={(value) =>
										handleInputChange("isActive", value)
									}
								>
									Active
								</Switch>
							</div>
						</div>
					</ModalBody>
					<ModalFooter>
						<Button color="danger" variant="light" onPress={onClose}>
							Cancel
						</Button>
						<Button color="primary" type="submit" isLoading={isLoading}>
							Update Item
						</Button>
					</ModalFooter>
				</form>
			</ModalContent>
		</Modal>
	);
}
