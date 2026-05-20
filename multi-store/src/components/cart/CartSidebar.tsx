"use client";

import {
	Button,
	Card,
	CardBody,
	Chip,
	Divider,
	Image,
	Input,
	Modal,
	ModalBody,
	ModalContent,
	ModalFooter,
	ModalHeader,
} from "@heroui/react";
import { CreditCard, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { CheckoutModal } from "@/components/checkout/CheckoutModal";
import { useCart } from "@/contexts/CartContext";
import { formatPrice } from "../../lib/utils/formatters";

export function CartSidebar({
	isOpen,
	onCloseAction,
}: {
	isOpen: boolean;
	onCloseAction: () => void;
}) {
	const params = useParams();
	const tenantSlug = (params.slug as string) || "default";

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

	const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);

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

	// Handle checkout - open CheckoutModal
	const handleCheckout = () => {
		setIsCheckoutModalOpen(true);
	};

	return (
		<>
			{/* Unified Checkout Modal */}
			<CheckoutModal
				isOpen={isCheckoutModalOpen}
				onClose={() => {
					setIsCheckoutModalOpen(false);
					onCloseAction(); // Close cart sidebar after checkout
				}}
				tenantSlug={tenantSlug}
			/>

			{/* Cart Sidebar Modal */}
			<Modal
				isOpen={isOpen}
				onClose={onCloseAction}
				placement="center"
				size="2xl"
				scrollBehavior="inside"
				backdrop="opaque"
				classNames={{
					base: "mx-4",
					body: "py-6",
					header: "border-b border-default-200",
					footer: "border-t border-default-200",
				}}
			>
				<ModalContent>
					{(onClose) => (
						<>
							<ModalHeader className="flex items-center gap-2">
								<ShoppingBag className="h-5 w-5 text-primary" />
								<div className="flex flex-1 items-center justify-between">
									<span className="text-lg font-semibold">Shopping Cart</span>
									{cartCount > 0 && (
										<Chip color="primary" size="sm" variant="flat">
											{cartCount} {cartCount === 1 ? "item" : "items"}
										</Chip>
									)}
								</div>
							</ModalHeader>

							<ModalBody>
								{/* Loading State */}
								{isLoading && (
									<div className="flex justify-center py-8">
										<p className="text-default-500">Loading cart...</p>
									</div>
								)}

								{/* Error State */}
								{error && (
									<Card className="border-danger-200 bg-danger-50">
										<CardBody>
											<p className="text-danger text-sm">{error}</p>
										</CardBody>
									</Card>
								)}

								{/* Empty Cart State */}
								{!isLoading && cart.length === 0 && (
									<div className="flex flex-col items-center justify-center py-12 text-center px-4">
										<ShoppingBag className="h-20 w-20 text-default-300 mb-6 stroke-1" />
										<h3 className="text-lg font-semibold text-default-700 mb-3">
											Your cart is empty
										</h3>
										<p className="text-default-500 text-sm mb-6">
											Discover amazing products and start shopping
										</p>
										<Button
											color="primary"
											variant="flat"
											size="md"
											onPress={onClose}
											className="font-medium"
										>
											Browse Products
										</Button>
									</div>
								)}

								{/* Cart Items */}
								{!isLoading && cart.length > 0 && (
									<div className="space-y-4">
										{/* Cart Items List */}
										<div className="space-y-3">
											{cart.map((item) => (
												<Card
													key={item.id}
													className="border border-default-200"
												>
													<CardBody>
														<div className="flex gap-4">
															{/* Product Image */}
															{item.productImage ? (
																<div className="flex-shrink-0">
																	<Image
																		src={item.productImage.url}
																		alt={
																			item.productImage.alt || item.productName
																		}
																		className="w-16 h-16 object-cover rounded-lg"
																		fallbackSrc="/placeholder-product.jpg"
																	/>
																</div>
															) : (
																<div className="flex-shrink-0 w-16 h-16 bg-default-100 rounded-lg flex items-center justify-center">
																	<ShoppingBag className="h-6 w-6 text-default-400" />
																</div>
															)}

															{/* Product Details */}
															<div className="flex-1 min-w-0">
																<h4 className="font-medium text-sm line-clamp-2 mb-1">
																	{item.productName}
																</h4>

																<div className="flex items-center justify-between">
																	<div className="flex flex-col gap-1">
																		<p className="text-primary font-semibold text-sm">
																			{formatPrice(
																				item.unitPrice,
																				item.currency,
																			)}
																		</p>
																		{item.quantity > 1 && (
																			<p className="text-xs text-default-500">
																				{item.quantity} ×{" "}
																				{formatPrice(
																					item.unitPrice,
																					item.currency,
																				)}{" "}
																				={" "}
																				{formatPrice(
																					item.totalPrice,
																					item.currency,
																				)}
																			</p>
																		)}
																	</div>

																	{/* Quantity Controls */}
																	<div className="flex items-center gap-2">
																		<Button
																			isIconOnly
																			size="sm"
																			variant="flat"
																			onPress={() =>
																				handleQuantityChange(
																					item.id,
																					item.quantity - 1,
																				)
																			}
																			disabled={isLoading}
																		>
																			<Minus className="h-3 w-3" />
																		</Button>

																		<Input
																			type="number"
																			value={item.quantity.toString()}
																			onChange={(e) => {
																				const newQuantity =
																					parseInt(e.target.value) || 0;
																				if (newQuantity !== item.quantity) {
																					handleQuantityChange(
																						item.id,
																						newQuantity,
																					);
																				}
																			}}
																			className="w-16"
																			size="sm"
																			min="0"
																			disabled={isLoading}
																		/>

																		<Button
																			isIconOnly
																			size="sm"
																			variant="flat"
																			onPress={() =>
																				handleQuantityChange(
																					item.id,
																					item.quantity + 1,
																				)
																			}
																			disabled={isLoading}
																		>
																			<Plus className="h-3 w-3" />
																		</Button>

																		<Button
																			isIconOnly
																			size="sm"
																			color="danger"
																			variant="flat"
																			onPress={() => handleRemoveItem(item.id)}
																			disabled={isLoading}
																		>
																			<Trash2 className="h-3 w-3" />
																		</Button>
																	</div>
																</div>

																{/* Notes */}
																{item.notes && (
																	<p className="text-xs text-default-500 mt-2">
																		Note: {item.notes}
																	</p>
																)}
															</div>
														</div>
													</CardBody>
												</Card>
											))}
										</div>

										{/* Cart Summary */}
										<Divider />

										<div className="space-y-3">
											<div className="flex justify-between items-center">
												<span className="text-default-600">
													Subtotal ({cartCount} items)
												</span>
												<span className="font-semibold text-lg">
													{formatPrice(cartTotal, cart[0]?.currency || "INR")}
												</span>
											</div>

											<div className="flex justify-between items-center text-xs text-default-500">
												<span>Shipping and taxes calculated at checkout</span>
											</div>

											{/* Clear Cart Button */}
											<div className="pt-2">
												<Button
													variant="flat"
													color="danger"
													size="sm"
													onPress={handleClearCart}
													disabled={isLoading}
													startContent={<Trash2 className="h-3 w-3" />}
												>
													Clear Cart
												</Button>
											</div>
										</div>
									</div>
								)}
							</ModalBody>

							<ModalFooter>
								<div className="flex gap-2 w-full">
									<Button variant="flat" onPress={onClose} className="flex-1">
										Continue Shopping
									</Button>

									{cart.length > 0 && (
										<Button
											color="primary"
											onPress={handleCheckout}
											disabled={isLoading}
											startContent={<CreditCard className="h-4 w-4" />}
											className="flex-1"
										>
											Checkout (
											{formatPrice(cartTotal, cart[0]?.currency || "INR")})
										</Button>
									)}
								</div>
							</ModalFooter>
						</>
					)}
				</ModalContent>
			</Modal>
		</>
	);
}
