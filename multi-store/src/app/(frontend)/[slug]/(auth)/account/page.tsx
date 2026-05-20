"use client";

import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { Image } from "@heroui/image";
import { Tab, Tabs } from "@heroui/tabs";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { CheckoutModal } from "@/components/checkout/CheckoutModal";
import { useCart } from "@/contexts/CartContext";
import { formatPrice } from "@/lib/utils/formatters";
import { AddressManager } from "./(settings)/AddressManager";
import { SettingsForm } from "./(settings)/SettingsForm";
import { HistoryTab } from "./(tabs)/HistoryTab";
import { PurchasesTab } from "./(tabs)/PurchasesTab";

const AccountPage = () => {
	const router = useRouter();
	const searchParams = useSearchParams();
	const currentTab = searchParams.get("tab") || "overview";

	const tabs = [
		{ key: "overview", title: "Overview" },
		{ key: "purchases", title: "Purchases" },
		{ key: "history", title: "History" },
		{ key: "cart", title: "Cart" },
		{ key: "addresses", title: "Addresses" },
		{ key: "settings", title: "Settings" },
	];

	const handleTabChange = (key: React.Key) => {
		const newTab = key.toString();
		// Update URL with query param
		const url = new URL(window.location.href);
		url.searchParams.set("tab", newTab);
		router.push(url.pathname + url.search);
	};

	return (
		<div className="container mx-auto px-4 py-8">
			<div className="mb-6">
				<h1 className="text-2xl font-semibold tracking-tight">My Account</h1>
				<p className="text-sm text-muted-foreground">
					Manage your profile, orders, and preferences
				</p>
			</div>
			<Tabs
				aria-label="Account sections"
				items={tabs}
				variant="underlined"
				color="primary"
				className="w-full"
				selectedKey={currentTab}
				onSelectionChange={handleTabChange}
			>
				{tabs.map((t) => (
					<Tab key={t.key} title={t.title} className="w-full">
						{t.key === "settings" ? (
							<SettingsForm />
						) : t.key === "addresses" ? (
							<AddressManager />
						) : t.key === "purchases" ? (
							<PurchasesTab />
						) : t.key === "history" ? (
							<HistoryTab />
						) : t.key === "cart" ? (
							<CartPanel />
						) : (
							<Card>
								<CardBody>
									<div className="text-sm text-muted-foreground">
										{t.title} content coming soon.
									</div>
								</CardBody>
							</Card>
						)}
					</Tab>
				))}
			</Tabs>
		</div>
	);
};

export default AccountPage;

function CartPanel() {
	const params = useParams();
	const tenantSlug = params.slug as string;
	const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);

	const {
		cart,
		isLoading,
		error,
		cartCount,
		cartTotal,
		removeFromCart,
		updateQuantity,
		clearCart,
	} = useCart();

	// Handle quantity changes
	const handleQuantityChange = async (itemId: string, newQuantity: number) => {
		if (newQuantity <= 0) {
			await removeFromCart(itemId);
		} else {
			await updateQuantity(itemId, newQuantity);
		}
	};

	// Handle item removal
	const handleRemoveItem = async (itemId: string) => {
		await removeFromCart(itemId);
	};

	// Handle clear cart
	const handleClearCart = async () => {
		await clearCart();
	};

	// Handle checkout
	const handleCheckout = () => {
		setIsCheckoutModalOpen(true);
	};

	if (isLoading) {
		return (
			<Card>
				<CardBody>Loading cart…</CardBody>
			</Card>
		);
	}

	if (error || cart.length === 0) {
		return (
			<Card>
				<CardBody className="text-center py-12">
					<ShoppingBag className="h-20 w-20 text-default-300 mx-auto mb-6 stroke-1" />
					<h3 className="text-xl font-semibold text-default-700 mb-3">
						{error ? "Cart Not Available" : "Your cart is empty"}
					</h3>
					<p className="text-default-500 text-sm mb-6 max-w-md mx-auto">
						{error
							? "We couldn't load your cart. Don't worry, you can start shopping now!"
							: "Discover amazing products and add them to your cart"}
					</p>
					<Button
						color="primary"
						variant="flat"
						size="lg"
						as={Link}
						href={"shop"}
						className="font-medium"
					>
						Start Shopping
					</Button>
				</CardBody>
			</Card>
		);
	}

	return (
		<>
			<CheckoutModal
				isOpen={isCheckoutModalOpen}
				onClose={() => setIsCheckoutModalOpen(false)}
				tenantSlug={tenantSlug}
			/>

			<div className="space-y-6">
				{/* Cart Summary */}
				<Card>
					<CardBody>
						<div className="flex items-center justify-between mb-4">
							<div>
								<h3 className="text-lg font-semibold">Shopping Cart</h3>
								<p className="text-sm text-default-500">
									{cartCount} {cartCount === 1 ? "item" : "items"}
								</p>
							</div>
							<div className="text-right">
								<p className="text-2xl font-bold">
									{formatPrice(cartTotal, cart[0]?.currency || "INR")}
								</p>
							</div>
						</div>

						<div className="flex gap-3">
							<Button
								color="primary"
								size="lg"
								className="flex-1"
								startContent={<ShoppingBag className="h-4 w-4" />}
								onPress={handleCheckout}
							>
								Proceed to Checkout
							</Button>
							<Button
								variant="bordered"
								color="danger"
								size="lg"
								onPress={handleClearCart}
								startContent={<Trash2 className="h-4 w-4" />}
							>
								Clear Cart
							</Button>
						</div>
					</CardBody>
				</Card>

				{/* Cart Items */}
				<div className="space-y-4">
					{cart.map((item) => (
						<Card key={item.id}>
							<CardBody>
								<div className="flex gap-4">
									{/* Product Image */}
									{item.productImage ? (
										<div className="flex-shrink-0">
											<Image
												src={item.productImage.url}
												alt={item.productImage.alt || item.productName}
												className="w-20 h-20 object-cover rounded-lg"
												fallbackSrc="/placeholder-product.jpg"
											/>
										</div>
									) : (
										<div className="flex-shrink-0 w-20 h-20 bg-default-100 rounded-lg flex items-center justify-center">
											<ShoppingBag className="h-8 w-8 text-default-400" />
										</div>
									)}

									{/* Product Details */}
									<div className="flex-1 min-w-0">
										<h4 className="font-semibold text-lg line-clamp-2 mb-2">
											{item.productName}
										</h4>

										<div className="flex items-center justify-between">
											<div className="flex flex-col gap-1">
												<p className="text-primary font-semibold text-lg">
													{formatPrice(item.unitPrice, item.currency)}
												</p>
												{item.quantity > 1 && (
													<p className="text-sm text-default-500">
														{item.quantity} ×{" "}
														{formatPrice(item.unitPrice, item.currency)} ={" "}
														{formatPrice(item.totalPrice, item.currency)}
													</p>
												)}
											</div>

											{/* Quantity Controls */}
											<div className="flex items-center gap-3">
												<Button
													isIconOnly
													size="sm"
													variant="flat"
													onPress={() =>
														handleQuantityChange(item.id, item.quantity - 1)
													}
													disabled={isLoading}
												>
													<Minus className="h-4 w-4" />
												</Button>

												<span className="font-medium text-lg min-w-[2rem] text-center">
													{item.quantity}
												</span>

												<Button
													isIconOnly
													size="sm"
													variant="flat"
													onPress={() =>
														handleQuantityChange(item.id, item.quantity + 1)
													}
													disabled={isLoading}
												>
													<Plus className="h-4 w-4" />
												</Button>

												<Button
													isIconOnly
													size="sm"
													color="danger"
													variant="flat"
													onPress={() => handleRemoveItem(item.id)}
													disabled={isLoading}
												>
													<Trash2 className="h-4 w-4" />
												</Button>
											</div>
										</div>

										{/* Notes */}
										{item.notes && (
											<div className="mt-3">
												<p className="text-sm text-default-500">
													<strong>Note:</strong> {item.notes}
												</p>
											</div>
										)}
									</div>
								</div>
							</CardBody>
						</Card>
					))}
				</div>
			</div>
		</>
	);
}
