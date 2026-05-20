"use client";

import {
	Modal,
	ModalBody,
	ModalContent,
	ModalFooter,
	ModalHeader,
} from "@heroui/modal";
import { Button, Input } from "@heroui/react";
import { Select, SelectItem } from "@heroui/select";
import { addToast } from "@heroui/toast";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useCheckout } from "@/hooks/useCheckout";
import { useUserAddresses } from "@/hooks/useUserAddresses";
import type { Address } from "@/payload-types";

interface CheckoutFormData {
	name: string;
	email: string;
	phone: string;
}

interface CheckoutModalProps {
	isOpen: boolean;
	onClose: () => void;
	tenantSlug: string;
}

/**
 * Unified Checkout Modal Component
 * Used across the app: cart dialog, cart page, checkout page
 *
 * Features:
 * - Auto-populates customer info from logged-in user
 * - Address selection for authenticated users
 * - Toast notifications for all actions
 * - Razorpay payment integration
 * - Success redirect to orders page
 */
export function CheckoutModal({
	isOpen,
	onClose,
	tenantSlug,
}: CheckoutModalProps) {
	const router = useRouter();

	// Handle payment success - redirect to orders page
	const handlePaymentSuccess = (orderId: string) => {
		addToast({
			title: "Payment Successful!",
			description: `Your order has been placed successfully. Order ID: ${orderId}`,
			color: "success",
		});

		onClose();
		router.push(`/account?tab=purchases`);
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

	// React Hook Form setup
	const {
		control,
		handleSubmit: handleFormSubmit,
		reset,
		formState: { isDirty, errors: formErrors },
	} = useForm<CheckoutFormData>({
		defaultValues: {
			name: "",
			email: "",
			phone: "",
		},
	});

	const [selectedAddressId, setSelectedAddressId] = useState<string>("");
	const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);

	// Auto-populate form when modal opens and user is loaded
	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation> We only want to run this effect when the modal opens, not on every render.</explanation>
	useEffect(() => {
		if (isOpen && currentUser) {
			const autoPopulated = getAutoPopulatedCustomerInfo();
			// Only reset if form is pristine
			if (!isDirty) {
				reset({
					name: autoPopulated.name || "",
					email: autoPopulated.email || "",
					phone: autoPopulated.phone || "",
				});
			}
		}
	}, [isOpen]); // Run only when modal opens

	// Auto-select default address
	useEffect(() => {
		if (isOpen && defaultAddress && !selectedAddressId) {
			setSelectedAddressId(defaultAddress.id);
			setSelectedAddress(defaultAddress);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isOpen, defaultAddress, selectedAddressId]); // Run when modal opens or default address changes

	// Handle address selection change
	const handleAddressChange = (addressId: string) => {
		setSelectedAddressId(addressId);
		const address = addresses.find((addr) => addr.id === addressId);
		setSelectedAddress(address || null);
	};

	const onSubmit = async (data: CheckoutFormData) => {
		try {
			addToast({
				title: "Initiating Payment",
				description: "Opening Razorpay payment gateway...",
				color: "default",
			});

			await initiateCheckout({
				name: data.name,
				email: data.email,
				phone: data.phone || undefined,
			});

			// Payment modal will open automatically
			// After successful payment verification, handlePaymentSuccess will be called
		} catch (err) {
			console.error("Checkout failed:", err);
			addToast({
				title: "Checkout Failed",
				description: err instanceof Error ? err.message : "Please try again",
				color: "danger",
			});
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

	// Show error toast when error changes
	useEffect(() => {
		if (error) {
			addToast({
				title: "Error",
				description: error,
				color: "danger",
			});
		}
	}, [error]);

	return (
		<Modal isOpen={isOpen} onClose={onClose} size="2xl" scrollBehavior="inside">
			<ModalContent>
				{(onClose) => (
					<form onSubmit={handleFormSubmit(onSubmit)}>
						<ModalHeader className="flex flex-col gap-1">
							<h2 className="text-2xl font-bold">Checkout</h2>
							{currentUser && (
								<p className="text-sm text-gray-600">
									Logged in as: {currentUser.name}
								</p>
							)}
							<p className="text-lg font-semibold mt-2">
								Total: ₹{(cartTotal / 100).toFixed(2)}
							</p>
						</ModalHeader>
						<ModalBody>
							<div className="space-y-4">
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

								<Controller
									name="name"
									control={control}
									rules={{ required: "Name is required" }}
									render={({ field }) => (
										<Input
											{...field}
											label="Full Name"
											placeholder="Enter your name"
											isRequired
											isDisabled={isLoading}
											isInvalid={!!formErrors.name}
											errorMessage={formErrors.name?.message}
											description={
												currentUser && !isDirty
													? "Auto-filled from your profile"
													: undefined
											}
										/>
									)}
								/>

								<Controller
									name="email"
									control={control}
									rules={{
										required: "Email is required",
										pattern: {
											value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
											message: "Invalid email address",
										},
									}}
									render={({ field }) => (
										<Input
											{...field}
											type="email"
											label="Email"
											placeholder="Enter your email"
											isRequired
											isDisabled={isLoading}
											isInvalid={!!formErrors.email}
											errorMessage={formErrors.email?.message}
											description={
												currentUser && !isDirty
													? "Auto-filled from your profile"
													: undefined
											}
										/>
									)}
								/>

								<Controller
									name="phone"
									control={control}
									render={({ field }) => (
										<Input
											{...field}
											type="tel"
											label="Phone Number"
											placeholder="Enter your phone number"
											isDisabled={isLoading}
											description={
												currentUser && !isDirty && field.value
													? "Auto-filled from your profile"
													: undefined
											}
										/>
									)}
								/>

								<p className="text-xs text-gray-500">
									By proceeding, you agree to our terms and conditions
								</p>
							</div>
						</ModalBody>
						<ModalFooter>
							<Button color="default" variant="light" onPress={onClose}>
								Cancel
							</Button>
							<Button
								type="submit"
								color="primary"
								isLoading={isLoading}
								isDisabled={isLoading}
							>
								{isLoading
									? "Processing..."
									: `Pay ₹${(cartTotal / 100).toFixed(2)}`}
							</Button>
						</ModalFooter>
					</form>
				)}
			</ModalContent>
		</Modal>
	);
}
