"use client";

import { Badge, Button } from "@heroui/react";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { CartSidebar } from "./CartSidebar";

interface CartTriggerProps {
	variant?:
		| "solid"
		| "bordered"
		| "light"
		| "flat"
		| "faded"
		| "shadow"
		| "ghost";
	size?: "sm" | "md" | "lg";
	className?: string;
	showLabel?: boolean;
	isIconOnly?: boolean;
}

export function CartTrigger({
	variant = "flat",
	size = "md",
	className,
	showLabel = false,
	isIconOnly = true,
}: CartTriggerProps) {
	const { cartCount, isCartOpen, openCart, closeCart } = useCart();

	return (
		<>
			<Badge
				content={cartCount > 0 ? cartCount : ""}
				color="primary"
				isInvisible={cartCount === 0}
				placement="top-right"
				size="sm"
			>
				<Button
					variant={variant}
					size={size}
					className={className}
					onPress={openCart}
					isIconOnly={isIconOnly}
					startContent={
						!isIconOnly ? <ShoppingBag className="h-4 w-4" /> : undefined
					}
				>
					{isIconOnly ? (
						<ShoppingBag className="h-5 w-5" />
					) : (
						showLabel && "Cart"
					)}
				</Button>
			</Badge>

			<CartSidebar isOpen={isCartOpen} onCloseAction={closeCart} />
		</>
	);
}
