"use client";

import { Button } from "@heroui/button";
import { Chip } from "@heroui/chip";
import { Input } from "@heroui/input";
import {
	Modal,
	ModalBody,
	ModalContent,
	ModalFooter,
	ModalHeader,
	useDisclosure,
} from "@heroui/modal";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useCart } from "@/contexts/CartContext";
import type { Product } from "@/payload-types";
import { extractObject } from "@/utils/extractObject";

interface AddToCartButtonProps {
	product: Product;
	className?: string;
	variant?:
		| "solid"
		| "bordered"
		| "light"
		| "flat"
		| "faded"
		| "shadow"
		| "ghost";
	size?: "sm" | "md" | "lg";
	disabled?: boolean;
	showAddToCartButton?: boolean;
}

export function AddToCartButton({
	product,
	className,
	variant = "solid",
	size = "md",
	disabled = false,
	showAddToCartButton = true,
}: AddToCartButtonProps) {
	const { isOpen, onOpen, onOpenChange } = useDisclosure();
	const [quantity, setQuantity] = useState(1);
	const { addToCart, isLoading } = useCart();

	// Extract product details
	const item = extractObject(product.item);

	const productName =
		product.name ||
		(item && typeof item === "object" && "name" in item
			? (item.name as string)
			: "Unknown Product");

	const productPrice = product.pricing?.price || 0;
	const currency = product.pricing?.currency || "INR";

	// More flexible stock check - if status is "in-stock", allow even if quantity is 0
	// (this handles cases where stock quantity isn't properly managed)
	const isInStock = product.inventory?.stockStatus === "in-stock";

	// For quantity limits, use at least 1 if status is in-stock but quantity is 0
	const stockQuantity =
		product.inventory?.stockQuantity ||
		(product.inventory?.stockStatus === "in-stock" ? 1 : 0);

	const maxQuantity = Math.min(
		stockQuantity || 1,
		10, // Max 10 items per add
	);

	// Check all conditions for showing button
	const shouldShowButton = showAddToCartButton && !disabled && isInStock;

	// Don't show button if explicitly disabled or configured to not show
	if (!shouldShowButton) {
		return null;
	}

	const handleQuantityChange = (newQuantity: number) => {
		if (newQuantity >= 1 && newQuantity <= maxQuantity) {
			setQuantity(newQuantity);
		}
	};

	const handleAddToCart = async () => {
		try {
			// Tenant is now extracted server-side from request host
			await addToCart(product.id, quantity);

			toast.success(
				`Added ${quantity} ${productName}${quantity > 1 ? "s" : ""} to cart`,
			);
			onOpenChange(); // Close modal
			setQuantity(1); // Reset quantity
		} catch (error) {
			console.error("Add to cart error:", error);
			toast.error("Something went wrong. Please try again.");
		}
	};

	return (
		<>
			<Button
				color="primary"
				variant={variant}
				size={size}
				className={className}
				onPress={onOpen}
				startContent={<ShoppingCart className="h-4 w-4" />}
				isDisabled={!isInStock}
			>
				Add to Cart
			</Button>

			<Modal
				isOpen={isOpen}
				onOpenChange={onOpenChange}
				placement="center"
				size="md"
			>
				<ModalContent>
					{(onClose) => (
						<>
							<ModalHeader className="flex flex-col gap-1">
								Add to Cart
							</ModalHeader>
							<ModalBody>
								<div className="space-y-4">
									{/* Product Info */}
									<div className="flex items-start gap-3">
										<div className="flex-1">
											<h3 className="font-semibold text-lg">{productName}</h3>
											<p className="text-2xl font-bold text-success">
												{currency} {productPrice}
											</p>

											{/* Stock Info */}
											<Chip
												size="sm"
												color={isInStock ? "success" : "danger"}
												variant="flat"
												className="mt-2"
											>
												{isInStock
													? `${stockQuantity} in stock`
													: "Out of stock"}
											</Chip>
										</div>
									</div>

									{/* Quantity Selection */}
									<div className="space-y-2">
										<p className="text-sm font-medium">Quantity</p>
										<div className="flex items-center gap-3">
											<Button
												isIconOnly
												size="sm"
												variant="bordered"
												onPress={() => handleQuantityChange(quantity - 1)}
												isDisabled={quantity <= 1}
											>
												<Minus className="h-3 w-3" />
											</Button>

											<Input
												type="number"
												value={quantity.toString()}
												onChange={(e) =>
													handleQuantityChange(parseInt(e.target.value) || 1)
												}
												className="w-20"
												size="sm"
												min="1"
												max={maxQuantity.toString()}
												aria-label="Product quantity"
											/>

											<Button
												isIconOnly
												size="sm"
												variant="bordered"
												onPress={() => handleQuantityChange(quantity + 1)}
												isDisabled={quantity >= maxQuantity}
											>
												<Plus className="h-3 w-3" />
											</Button>
										</div>
										<p className="text-xs text-default-500">
											Maximum {maxQuantity} items available
										</p>
									</div>

									{/* Total */}
									<div className="border-t pt-4">
										<div className="flex justify-between items-center">
											<span className="font-medium">Total:</span>
											<span className="text-xl font-bold text-success">
												{currency} {(productPrice * quantity).toFixed(2)}
											</span>
										</div>
									</div>
								</div>
							</ModalBody>
							<ModalFooter>
								<Button
									color="danger"
									variant="light"
									onPress={onClose}
									isDisabled={isLoading}
								>
									Cancel
								</Button>
								<Button
									color="primary"
									onPress={handleAddToCart}
									isLoading={isLoading}
									startContent={
										!isLoading ? <ShoppingCart className="h-4 w-4" /> : null
									}
								>
									{isLoading ? "Adding..." : `Add ${quantity} to Cart`}
								</Button>
							</ModalFooter>
						</>
					)}
				</ModalContent>
			</Modal>
		</>
	);
}
