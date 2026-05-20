"use client";

import { Button } from "@heroui/button";
import { Checkbox } from "@heroui/checkbox";
import { Input, Textarea } from "@heroui/input";
import {
	Modal,
	ModalBody,
	ModalContent,
	ModalFooter,
	ModalHeader,
} from "@heroui/modal";
import { addToast } from "@heroui/toast";
import { useState } from "react";

interface AddVendorModalProps {
	isOpen: boolean;
	onClose: () => void;
	onVendorAdded?: () => void;
}

export default function AddVendorModal({
	isOpen,
	onClose,
	onVendorAdded,
}: AddVendorModalProps) {
	const [isLoading, setIsLoading] = useState(false);
	const [formData, setFormData] = useState({
		name: "",
		code: "",
		email: "",
		phone: "",
		address: {
			line1: "",
			line2: "",
			city: "",
			state: "",
			zip: "",
			country: "USA",
		},
		taxId: "",
		isActive: true,
		notes: "",
	});

	const handleInputChange = (field: string, value: string | boolean) => {
		if (field.startsWith("address.")) {
			const addressField = field.replace("address.", "");
			setFormData((prev) => ({
				...prev,
				address: { ...prev.address, [addressField]: value },
			}));
		} else {
			setFormData((prev) => ({ ...prev, [field]: value }));
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);

		try {
			const response = await fetch("/api/vendors", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(formData),
			});

			if (!response.ok) {
				throw new Error("Failed to create vendor");
			}

			const newVendor = await response.json();

			addToast({
				title: "Success",
				description: `Vendor "${newVendor.name}" has been created successfully.`,
				color: "success",
			});

			// Reset form
			setFormData({
				name: "",
				code: "",
				email: "",
				phone: "",
				address: {
					line1: "",
					line2: "",
					city: "",
					state: "",
					zip: "",
					country: "USA",
				},
				taxId: "",
				isActive: true,
				notes: "",
			});

			onVendorAdded?.();
			onClose();
		} catch (error) {
			console.error("Error creating vendor:", error);
			addToast({
				title: "Error",
				description: "Failed to create vendor. Please try again.",
				color: "danger",
			});
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<Modal isOpen={isOpen} onClose={onClose} size="2xl" scrollBehavior="inside">
			<ModalContent>
				<form onSubmit={handleSubmit}>
					<ModalHeader>Add New Vendor</ModalHeader>
					<ModalBody className="gap-4">
						{/* Basic Information */}
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<Input
								label="Vendor Name"
								placeholder="Enter vendor name"
								value={formData.name}
								onChange={(e) => handleInputChange("name", e.target.value)}
								isRequired
							/>
							<Input
								label="Vendor Code"
								placeholder="AUTO (auto-generated if empty)"
								value={formData.code}
								onChange={(e) => handleInputChange("code", e.target.value)}
								description="Leave empty for auto-generation"
							/>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<Input
								type="email"
								label="Email"
								placeholder="vendor@example.com"
								value={formData.email}
								onChange={(e) => handleInputChange("email", e.target.value)}
							/>
							<Input
								type="tel"
								label="Phone"
								placeholder="+1 (555) 123-4567"
								value={formData.phone}
								onChange={(e) => handleInputChange("phone", e.target.value)}
							/>
						</div>

						{/* Address */}
						<div className="space-y-4">
							<h4 className="text-sm font-medium text-foreground">Address</h4>
							<div className="grid grid-cols-1 gap-4">
								<Input
									label="Address Line 1"
									placeholder="Enter street address"
									value={formData.address.line1}
									onChange={(e) =>
										handleInputChange("address.line1", e.target.value)
									}
								/>
								<Input
									label="Address Line 2"
									placeholder="Suite, building, etc. (optional)"
									value={formData.address.line2}
									onChange={(e) =>
										handleInputChange("address.line2", e.target.value)
									}
								/>
								<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
									<Input
										label="City"
										placeholder="Enter city"
										value={formData.address.city}
										onChange={(e) =>
											handleInputChange("address.city", e.target.value)
										}
									/>
									<Input
										label="State"
										placeholder="Enter state"
										value={formData.address.state}
										onChange={(e) =>
											handleInputChange("address.state", e.target.value)
										}
									/>
									<Input
										label="ZIP Code"
										placeholder="12345"
										value={formData.address.zip}
										onChange={(e) =>
											handleInputChange("address.zip", e.target.value)
										}
									/>
								</div>
								<Input
									label="Country"
									placeholder="Enter country"
									value={formData.address.country}
									onChange={(e) =>
										handleInputChange("address.country", e.target.value)
									}
								/>
							</div>
						</div>

						{/* Tax Information */}
						<Input
							label="Tax ID"
							placeholder="Enter tax identification number"
							value={formData.taxId}
							onChange={(e) => handleInputChange("taxId", e.target.value)}
							description="Federal Tax ID, SSN, or other tax identifier"
						/>

						{/* Status */}
						<Checkbox
							isSelected={formData.isActive}
							onValueChange={(checked) =>
								handleInputChange("isActive", checked)
							}
						>
							Active Vendor
						</Checkbox>

						{/* Notes */}
						<Textarea
							label="Notes"
							placeholder="Additional notes about the vendor..."
							value={formData.notes}
							onChange={(e) => handleInputChange("notes", e.target.value)}
							minRows={3}
						/>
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
						<Button color="primary" type="submit" isLoading={isLoading}>
							{isLoading ? "Creating..." : "Create Vendor"}
						</Button>
					</ModalFooter>
				</form>
			</ModalContent>
		</Modal>
	);
}
