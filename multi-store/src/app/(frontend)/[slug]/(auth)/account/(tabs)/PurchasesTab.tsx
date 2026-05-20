"use client";

import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Spinner } from "@heroui/spinner";
import { addToast } from "@heroui/toast";
import { Calendar, CreditCard, Package } from "lucide-react";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/utils/formatters";
import type { Order } from "@/payload-types";

/**
 * Purchases Tab Component
 * Displays user's order history
 */
export function PurchasesTab() {
	const [orders, setOrders] = useState<Order[]>([]);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const fetchOrders = async () => {
			try {
				setIsLoading(true);
				const response = await fetch("/api/users/me/orders", {
					credentials: "include",
				});

				const data = await response.json();

				if (data.success) {
					setOrders(data.orders || []);
				} else {
					throw new Error(data.error || "Failed to fetch orders");
				}
			} catch (error) {
				console.error("Error fetching orders:", error);
				addToast({
					title: "Error",
					description: "Failed to load your orders",
					color: "danger",
				});
			} finally {
				setIsLoading(false);
			}
		};

		fetchOrders();
	}, []);

	const getStatusColor = (
		status: string,
	): "default" | "primary" | "success" | "warning" | "danger" => {
		switch (status) {
			case "confirmed":
			case "delivered":
				return "success";
			case "processing":
			case "shipped":
				return "primary";
			case "pending_payment":
				return "warning";
			case "cancelled":
			case "payment_failed":
				return "danger";
			default:
				return "default";
		}
	};

	const getPaymentStatusColor = (
		status: string,
	): "default" | "success" | "warning" | "danger" => {
		switch (status) {
			case "captured":
				return "success";
			case "authorized":
				return "warning";
			case "failed":
			case "cancelled":
				return "danger";
			default:
				return "default";
		}
	};

	if (isLoading) {
		return (
			<div className="flex justify-center items-center py-12">
				<Spinner size="lg" />
			</div>
		);
	}

	if (orders.length === 0) {
		return (
			<Card>
				<CardBody className="text-center py-12">
					<Package className="h-16 w-16 text-default-300 mx-auto mb-4" />
					<h3 className="text-lg font-medium text-default-600 mb-2">
						No orders yet
					</h3>
					<p className="text-default-400 text-sm mb-4">
						Start shopping to see your orders here
					</p>
					<Button color="primary" href="/shop">
						Browse Products
					</Button>
				</CardBody>
			</Card>
		);
	}

	return (
		<div className="space-y-4">
			<div className="flex justify-between items-center mb-4">
				<h2 className="text-xl font-semibold">My Orders</h2>
				<p className="text-sm text-default-500">
					{orders.length} {orders.length === 1 ? "order" : "orders"}
				</p>
			</div>

			{orders.map((order) => (
				<Card key={order.id} className="w-full">
					<CardHeader className="flex justify-between">
						<div className="flex flex-col gap-1">
							<div className="flex items-center gap-2">
								<Package className="h-4 w-4" />
								<span className="font-semibold">
									Order #{order.orderNumber}
								</span>
							</div>
							<div className="flex items-center gap-2 text-sm text-default-500">
								<Calendar className="h-3 w-3" />
								<span>
									{new Date(order.createdAt).toLocaleDateString("en-US", {
										year: "numeric",
										month: "long",
										day: "numeric",
									})}
								</span>
							</div>
						</div>
						<div className="flex flex-col items-end gap-2">
							<Chip color={getStatusColor(order.status)} size="sm">
								{order.status.replace("_", " ").toUpperCase()}
							</Chip>
							<Chip
								color={getPaymentStatusColor(order.paymentStatus)}
								size="sm"
								variant="flat"
							>
								{order.paymentStatus.replace("_", " ").toUpperCase()}
							</Chip>
						</div>
					</CardHeader>
					<CardBody>
						<div className="space-y-3">
							{/* Customer Info */}
							<div className="text-sm">
								<p className="text-default-600">
									<span className="font-medium">Customer:</span>{" "}
									{order.customerInfo?.name}
								</p>
								<p className="text-default-600">
									<span className="font-medium">Email:</span>{" "}
									{order.customerInfo?.email}
								</p>
								{order.customerInfo?.phone && (
									<p className="text-default-600">
										<span className="font-medium">Phone:</span>{" "}
										{order.customerInfo.phone}
									</p>
								)}
							</div>

							{/* Items */}
							<div>
								<p className="text-sm font-medium mb-2">Items:</p>
								<div className="space-y-2">
									{order.items?.map((item) => (
										<div
											key={`${order.id}-${typeof item.product === "string" ? item.product : item.product?.id || Math.random()}`}
											className="flex justify-between text-sm bg-default-50 p-2 rounded"
										>
											<span>
												{item.productSnapshot?.name || "Product"} x{" "}
												{item.quantity}
											</span>
											<span className="font-medium">
												{formatPrice(item.totalPrice, order.pricing?.currency)}
											</span>
										</div>
									))}
								</div>
							</div>

							{/* Pricing */}
							<div className="border-t pt-3">
								<div className="flex justify-between items-center">
									<div className="flex items-center gap-2">
										<CreditCard className="h-4 w-4" />
										<span className="font-semibold">Total:</span>
									</div>
									<span className="text-lg font-bold text-primary">
										{formatPrice(
											order.pricing?.total || 0,
											order.pricing?.currency,
										)}
									</span>
								</div>
							</div>

							{/* Payment Reference */}
							{order.paymentReference && (
								<div className="text-xs text-default-400">
									Payment Reference: {order.paymentReference}
								</div>
							)}
						</div>
					</CardBody>
				</Card>
			))}
		</div>
	);
}
