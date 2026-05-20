"use client";

import { Button, Input, Select, SelectItem } from "@heroui/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCheckout } from "@/hooks/useCheckout";
import { useUserAddresses } from "@/hooks/useUserAddresses";
import type { Address } from "@/payload-types";

interface CheckoutFormProps {
	tenantSlug: string;
	onSuccess?: (orderId: string) => void;
}

/**
 * Example Checkout Form Component
 *
 * Features:
 * - Auto-populates customer info from logged-in user
 * - Address selection for authenticated users
 * - Allows editing of pre-filled fields
 * - Handles both authenticated and guest checkouts
 * - Integrates with Razorpay payment gateway
 */
export function CheckoutFormExample({
	tenantSlug,
	onSuccess,
}: CheckoutFormProps) {
	const router = useRouter();

	// Handle payment success - redirect to order confirmation
	const handlePaymentSuccess = (orderId: string) => {
		if (onSuccess) {
			onSuccess(orderId);
		} else {
			// Default behavior: redirect to order page or account
			router.push(`/account?tab=purchases`);
		}
	};

	const {
		initiateCheckout,
		isLoading,
		error,
		cartTotal,
		getAutoPopulatedCustomerInfo,
		currentUser,
	} = useCheckout(tenantSlug, handlePaymentSuccess);

	// Fetch user addresses
	const {
		addresses,
		defaultAddress,
		isLoading: addressesLoading,
	} = useUserAddresses();

	const [formData, setFormData] = useState({
		name: "",
		email: "",
		phone: "",
	});

	const [selectedAddressId, setSelectedAddressId] = useState<string>("");
	const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
	const [isFormDirty, setIsFormDirty] = useState(false);

	// Auto-populate form when user is loaded
	useEffect(() => {
		if (currentUser && !isFormDirty) {
			const autoPopulated = getAutoPopulatedCustomerInfo();
			setFormData({
				name: autoPopulated.name || "",
				email: autoPopulated.email || "",
				phone: autoPopulated.phone || "",
			});
		}
	}, [currentUser, isFormDirty, getAutoPopulatedCustomerInfo]);

	// Auto-select default address
	useEffect(() => {
		if (defaultAddress && !selectedAddressId) {
			setSelectedAddressId(defaultAddress.id);
			setSelectedAddress(defaultAddress);
		}
	}, [defaultAddress, selectedAddressId]);

	// Handle address selection change
	const handleAddressChange = (addressId: string) => {
		setSelectedAddressId(addressId);
		const address = addresses.find((addr) => addr.id === addressId);
		setSelectedAddress(address || null);
	};

	const handleInputChange = (field: keyof typeof formData, value: string) => {
		setIsFormDirty(true);
		setFormData((prev) => ({
			...prev,
			[field]: value,
		}));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!formData.name || !formData.email) {
			alert("Please fill in all required fields");
			return;
		}

		try {
			await initiateCheckout({
				name: formData.name,
				email: formData.email,
				phone: formData.phone || undefined,
			});

			// Payment modal will open automatically
			// After successful payment verification, handlePaymentSuccess will be called
		} catch (err) {
			console.error("Checkout failed:", err);
		}
	};

	// Format address for display
	const formatAddress = (addr: Address) => {
		const address = addr.address;
		if (!address) return "";

		const cityName = typeof address.city === "object" ? address.city?.name : "";
		const stateName =
			typeof address.state === "object" ? address.state?.name : "";

		const parts = [
			address.line1,
			cityName,
			stateName,
			address.postalCode,
		].filter(Boolean);

		return parts.join(", ");
	};

	return (
		<form onSubmit={handleSubmit} className="space-y-4 max-w-md mx-auto">
			<div className="mb-4">
				<h2 className="text-2xl font-bold mb-2">Checkout</h2>
				{currentUser && (
					<p className="text-sm text-gray-600">
						Logged in as: {currentUser.name}
					</p>
				)}
				<p className="text-lg font-semibold mt-2">
					Total: ₹{(cartTotal / 100).toFixed(2)}
				</p>
			</div>

			{/* Address Selection for Authenticated Users */}
			{currentUser && addresses.length > 0 && (
				<Select
					label="Delivery Address"
					placeholder="Select a delivery address"
					selectedKeys={selectedAddressId ? [selectedAddressId] : []}
					onSelectionChange={(keys) => {
						const selectedKey = Array.from(keys)[0] as string;
						handleAddressChange(selectedKey);
					}}
					isLoading={addressesLoading}
					isDisabled={isLoading}
					description={
						selectedAddress?.isDefault ? "Default address" : undefined
					}
				>
					{addresses.map((addr) => (
						<SelectItem key={addr.id} textValue={addr.name}>
							<div className="flex flex-col">
								<span className="font-medium">{addr.name}</span>
								<span className="text-sm text-gray-600">
									{formatAddress(addr)}
								</span>
							</div>
						</SelectItem>
					))}
				</Select>
			)}

			<Input
				label="Full Name"
				placeholder="Enter your name"
				value={formData.name}
				onChange={(e) => handleInputChange("name", e.target.value)}
				isRequired
				isDisabled={isLoading}
				description={
					currentUser && !isFormDirty
						? "Auto-filled from your profile"
						: undefined
				}
			/>

			<Input
				type="email"
				label="Email"
				placeholder="Enter your email"
				value={formData.email}
				onChange={(e) => handleInputChange("email", e.target.value)}
				isRequired
				isDisabled={isLoading}
				description={
					currentUser && !isFormDirty
						? "Auto-filled from your profile"
						: undefined
				}
			/>

			<Input
				type="tel"
				label="Phone Number"
				placeholder="Enter your phone number"
				value={formData.phone}
				onChange={(e) => handleInputChange("phone", e.target.value)}
				isDisabled={isLoading}
				description={
					currentUser && !isFormDirty && formData.phone
						? "Auto-filled from your profile"
						: undefined
				}
			/>

			{error && (
				<div className="p-3 bg-red-50 border border-red-200 rounded-md text-red-600 text-sm">
					{error}
				</div>
			)}

			<Button
				type="submit"
				color="primary"
				isLoading={isLoading}
				isDisabled={isLoading || !formData.name || !formData.email}
				className="w-full"
			>
				{isLoading ? "Processing..." : `Pay ₹${(cartTotal / 100).toFixed(2)}`}
			</Button>

			<p className="text-xs text-gray-500 text-center">
				By proceeding, you agree to our terms and conditions
			</p>
		</form>
	);
}
