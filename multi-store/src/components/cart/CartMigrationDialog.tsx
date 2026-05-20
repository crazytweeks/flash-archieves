"use client";

import {
	Button,
	Modal,
	ModalBody,
	ModalContent,
	ModalFooter,
	ModalHeader,
	Radio,
	RadioGroup,
	Spinner,
} from "@heroui/react";
import { Merge, Package, ShoppingCart } from "lucide-react";
import { useState } from "react";

export type MergeStrategy = "merge" | "replace_with_guest" | "keep_user";

interface CartMigrationDialogProps {
	isOpen: boolean;
	onClose: () => void;
	onMigrate: (strategy: MergeStrategy) => Promise<void>;
	guestItemCount: number;
	userItemCount?: number;
	tenantSlug: string;
}

/**
 * Cart Migration Dialog Component
 *
 * Shows when an authenticated user has items in their guest cart (localStorage).
 * Allows user to choose how to merge guest cart with their saved cart.
 *
 * Strategies:
 * - merge: Combine both carts, add quantities for duplicate items
 * - replace_with_guest: Use guest cart, discard saved cart
 * - keep_user: Keep saved cart, discard guest cart
 */
export function CartMigrationDialog({
	isOpen,
	onClose,
	onMigrate,
	guestItemCount,
	userItemCount = 0,
	tenantSlug,
}: CartMigrationDialogProps) {
	const [selectedStrategy, setSelectedStrategy] =
		useState<MergeStrategy>("merge");
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const handleMigrate = async () => {
		setIsLoading(true);
		setError(null);

		try {
			await onMigrate(selectedStrategy);

			// Clear guest session from localStorage after successful migration
			const sessionKey = `cart_session_${tenantSlug}`;
			localStorage.removeItem(sessionKey);

			onClose();
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : "Migration failed";
			setError(errorMessage);
			console.error("Cart migration error:", err);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
			size="2xl"
			isDismissable={!isLoading}
			hideCloseButton={isLoading}
			classNames={{
				base: "max-w-2xl",
				body: "py-6",
				header: "border-b border-gray-200",
				footer: "border-t border-gray-200",
			}}
		>
			<ModalContent>
				<ModalHeader className="flex flex-col gap-1">
					<div className="flex items-center gap-2">
						<ShoppingCart className="w-6 h-6 text-primary" />
						<h2 className="text-xl font-bold">Merge Your Carts</h2>
					</div>
					<p className="text-sm font-normal text-gray-600">
						You have items in both your guest cart and your saved cart. How
						would you like to proceed?
					</p>
				</ModalHeader>

				<ModalBody>
					{/* Cart Info Summary */}
					<div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
						<div className="flex items-center gap-3">
							<div className="p-2 bg-orange-100 rounded-lg">
								<Package className="w-5 h-5 text-orange-600" />
							</div>
							<div>
								<p className="text-sm text-gray-600">Guest Cart</p>
								<p className="text-lg font-semibold">
									{guestItemCount} item{guestItemCount !== 1 ? "s" : ""}
								</p>
							</div>
						</div>

						<div className="flex items-center gap-3">
							<div className="p-2 bg-blue-100 rounded-lg">
								<ShoppingCart className="w-5 h-5 text-blue-600" />
							</div>
							<div>
								<p className="text-sm text-gray-600">Saved Cart</p>
								<p className="text-lg font-semibold">
									{userItemCount} item{userItemCount !== 1 ? "s" : ""}
								</p>
							</div>
						</div>
					</div>

					{/* Strategy Selection */}
					<RadioGroup
						value={selectedStrategy}
						onValueChange={(value) =>
							setSelectedStrategy(value as MergeStrategy)
						}
						classNames={{
							wrapper: "gap-4",
						}}
					>
						{/* Merge Strategy */}
						<Radio
							value="merge"
							classNames={{
								base: "inline-flex max-w-full w-full bg-content1 m-0 items-center justify-between flex-row-reverse cursor-pointer rounded-lg gap-4 p-4 border-2 border-transparent data-[selected=true]:border-primary",
							}}
						>
							<div className="w-full flex flex-col gap-1">
								<div className="flex items-center gap-2">
									<Merge className="w-5 h-5 text-primary" />
									<span className="font-semibold text-base">
										Merge Both Carts
									</span>
									<span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full ml-auto">
										Recommended
									</span>
								</div>
								<p className="text-sm text-gray-600">
									Combine items from both carts. If the same product exists in
									both, quantities will be added together.
								</p>
								<p className="text-xs text-gray-500 mt-1">
									Result: {guestItemCount + userItemCount} items (may be less if
									duplicates)
								</p>
							</div>
						</Radio>

						{/* Replace with Guest Strategy */}
						<Radio
							value="replace_with_guest"
							classNames={{
								base: "inline-flex max-w-full w-full bg-content1 m-0 items-center justify-between flex-row-reverse cursor-pointer rounded-lg gap-4 p-4 border-2 border-transparent data-[selected=true]:border-primary",
							}}
						>
							<div className="w-full flex flex-col gap-1">
								<div className="flex items-center gap-2">
									<Package className="w-5 h-5 text-orange-600" />
									<span className="font-semibold text-base">
										Use Guest Cart Only
									</span>
								</div>
								<p className="text-sm text-gray-600">
									Keep only the items from your current session. Your saved cart
									items will be discarded.
								</p>
								<p className="text-xs text-warning mt-1">
									⚠️ Warning: {userItemCount} saved item
									{userItemCount !== 1 ? "s" : ""} will be removed
								</p>
							</div>
						</Radio>

						{/* Keep User Cart Strategy */}
						<Radio
							value="keep_user"
							classNames={{
								base: "inline-flex max-w-full w-full bg-content1 m-0 items-center justify-between flex-row-reverse cursor-pointer rounded-lg gap-4 p-4 border-2 border-transparent data-[selected=true]:border-primary",
							}}
						>
							<div className="w-full flex flex-col gap-1">
								<div className="flex items-center gap-2">
									<ShoppingCart className="w-5 h-5 text-blue-600" />
									<span className="font-semibold text-base">
										Use Saved Cart Only
									</span>
								</div>
								<p className="text-sm text-gray-600">
									Keep your saved cart items. Items from your current session
									will be discarded.
								</p>
								<p className="text-xs text-warning mt-1">
									⚠️ Warning: {guestItemCount} guest item
									{guestItemCount !== 1 ? "s" : ""} will be removed
								</p>
							</div>
						</Radio>
					</RadioGroup>

					{/* Error Message */}
					{error && (
						<div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
							<p className="text-sm text-red-600">{error}</p>
						</div>
					)}
				</ModalBody>

				<ModalFooter>
					<Button variant="light" onPress={onClose} isDisabled={isLoading}>
						Cancel
					</Button>
					<Button
						color="primary"
						onPress={handleMigrate}
						isLoading={isLoading}
						startContent={
							isLoading ? <Spinner size="sm" color="white" /> : null
						}
					>
						{isLoading ? "Migrating..." : "Continue"}
					</Button>
				</ModalFooter>
			</ModalContent>
		</Modal>
	);
}
