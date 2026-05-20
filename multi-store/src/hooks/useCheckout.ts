"use client";

import { useState } from "react";
import { useCart } from "@/contexts/CartContext";

interface CustomerInfo {
	email: string;
	phone?: string;
	name: string;
}

interface RazorpayResponse {
	razorpay_payment_id: string;
	razorpay_order_id: string;
	razorpay_signature: string;
}

declare global {
	interface Window {
		Razorpay: new (options: {
			key: string;
			amount: number;
			currency: string;
			name: string;
			description: string;
			order_id: string;
			handler: (response: RazorpayResponse) => void;
			prefill: {
				email: string;
				contact?: string;
				name: string;
			};
			theme: {
				color: string;
			};
			modal: {
				ondismiss: () => void;
			};
		}) => {
			open: () => void;
		};
	}
}

export function useCheckout(
	tenantSlug: string,
	onPaymentSuccess?: (orderId: string) => void,
) {
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const { cartId, cartTotal, refreshCart, currentUser } = useCart();

	/**
	 * Get auto-populated customer info from logged-in user
	 * Returns pre-filled data if user is authenticated, empty otherwise
	 */
	const getAutoPopulatedCustomerInfo = (): Partial<CustomerInfo> => {
		if (!currentUser) {
			return {};
		}

		return {
			email: currentUser.email || "",
			name: currentUser.name || "",
			phone: currentUser.profile?.phone || undefined,
		};
	};

	const initiateCheckout = async (customerInfo: CustomerInfo) => {
		setIsLoading(true);
		setError(null);

		try {
			// Get session ID from localStorage (for guest users only)
			const sessionKey = `cart_session_${tenantSlug}`;
			const sessionId = localStorage.getItem(sessionKey);

			// Note: For authenticated users, backend will use req.user
			// sessionId is optional and only used for guests

			// Create checkout
			const checkoutResponse = await fetch("/api/shopping-cart/checkout", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				credentials: "include", // Important: Include cookies for authentication
				body: JSON.stringify({
					...(sessionId ? { sessionId } : {}), // Only include sessionId if present
					customerInfo,
				}),
			});

			const checkoutData = await checkoutResponse.json();

			if (!checkoutData.success) {
				throw new Error(checkoutData.error || "Failed to initiate checkout");
			}

			// Extract data from API response
			const { razorpayOrderId, razorpayKeyId, amount, order } = checkoutData;

			if (!razorpayOrderId || !razorpayKeyId) {
				throw new Error("Missing payment configuration from server");
			}

			// Load Razorpay script if not already loaded
			if (!window.Razorpay) {
				await loadRazorpayScript();
			}

			// Configure Razorpay options
			const options = {
				key: razorpayKeyId,
				amount: Math.round(amount * 100), // Convert to paise
				currency: order.pricing?.currency || "INR",
				name: "Your Store", // TODO: Get from tenant settings
				description: `Order #${order.orderNumber}`,
				order_id: razorpayOrderId,
				handler: async (response: RazorpayResponse) => {
					await verifyPayment(response);
				},
				prefill: {
					email: customerInfo.email,
					contact: customerInfo.phone,
					name: customerInfo.name,
				},
				theme: {
					color: "#0ea5e9", // TODO: Get from tenant theme
				},
				modal: {
					ondismiss: () => {
						setIsLoading(false);
						setError("Payment cancelled by user");
					},
				},
			};

			// Open Razorpay checkout
			const razorpay = new window.Razorpay(options);
			razorpay.open();
		} catch (err) {
			setIsLoading(false);
			const errorMessage =
				err instanceof Error ? err.message : "Checkout failed";
			setError(errorMessage);
			throw err;
		}
	};

	const verifyPayment = async (response: RazorpayResponse) => {
		try {
			const verificationResponse = await fetch(
				"/api/shopping-cart/verify-payment",
				{
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({
						...response,
					}),
				},
			);

			const verificationData = await verificationResponse.json();

			if (!verificationData.success) {
				throw new Error(
					verificationData.error || "Payment verification failed",
				);
			}

			// Payment successful - refresh cart and show success
			await refreshCart();
			setIsLoading(false);

			// Call success callback
			if (onPaymentSuccess && verificationData.order?.id) {
				onPaymentSuccess(verificationData.order.id);
			}

			// Return success data
			return {
				success: true,
				order: verificationData.order,
				message: "Payment completed successfully!",
			};
		} catch (err) {
			setIsLoading(false);
			const errorMessage =
				err instanceof Error ? err.message : "Payment verification failed";
			setError(errorMessage);
			throw err;
		}
	};

	const loadRazorpayScript = (): Promise<void> => {
		return new Promise((resolve, reject) => {
			const script = document.createElement("script");
			script.src = "https://checkout.razorpay.com/v1/checkout.js";
			script.onload = () => resolve();
			script.onerror = () =>
				reject(new Error("Failed to load Razorpay script"));
			document.body.appendChild(script);
		});
	};

	return {
		initiateCheckout,
		isLoading,
		error,
		cartTotal,
		cartId,
		getAutoPopulatedCustomerInfo,
		currentUser,
	};
}
