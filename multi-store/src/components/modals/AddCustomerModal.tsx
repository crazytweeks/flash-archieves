"use client";

import { Button } from "@heroui/button";
import { Input, Textarea } from "@heroui/input";
import {
	Modal,
	ModalBody,
	ModalContent,
	ModalFooter,
	ModalHeader,
} from "@heroui/modal";
import { Select, SelectItem } from "@heroui/select";
import { addToast } from "@heroui/toast";
import { useState } from "react";

interface AddCustomerModalProps {
	isOpen: boolean;
	onClose: () => void;
	onCustomerAdded?: () => void;
}

export default function AddCustomerModal({
	isOpen,
	onClose,
	onCustomerAdded,
}: AddCustomerModalProps) {
	const [isLoading, setIsLoading] = useState(false);
	const [formData, setFormData] = useState({
		name: "",
		email: "",
		phone: "",
		customerType: "individual",
		businessName: "",
		taxId: "",
		address: {
			line1: "",
			line2: "",
			city: "",
			state: "",
			zip: "",
			country: "USA",
		},
		emergencyContact: {
			name: "",
			phone: "",
			email: "",
			relationship: "",
		},
		preferredContact: "email",
		notes: "",
		isActive: true,
	});

	const handleInputChange = (field: string, value: string) => {
		if (field.startsWith("address.")) {
			const addressField = field.replace("address.", "");
			setFormData((prev) => ({
				...prev,
				address: { ...prev.address, [addressField]: value },
			}));
		} else if (field.startsWith("emergencyContact.")) {
			const emergencyField = field.replace("emergencyContact.", "");
			setFormData((prev) => ({
				...prev,
				emergencyContact: { ...prev.emergencyContact, [emergencyField]: value },
			}));
		} else {
			setFormData((prev) => ({ ...prev, [field]: value }));
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);

		try {
			const response = await fetch("/api/customers", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(formData),
			});

			if (!response.ok) {
				throw new Error("Failed to create customer");
			}

			const newCustomer = await response.json();

			addToast({
				title: "Success",
				description: `Customer "${newCustomer.name}" has been created successfully.`,
				color: "success",
			});

			// Reset form
			setFormData({
				name: "",
				email: "",
				phone: "",
				customerType: "individual",
				businessName: "",
				taxId: "",
				address: {
					line1: "",
					line2: "",
					city: "",
					state: "",
					zip: "",
					country: "USA",
				},
				emergencyContact: {
					name: "",
					phone: "",
					email: "",
					relationship: "",
				},
				preferredContact: "email",
				notes: "",
				isActive: true,
			});

			onCustomerAdded?.();
			onClose();
		} catch (error) {
			console.error("Error creating customer:", error);
			addToast({
				title: "Error",
				description: "Failed to create customer. Please try again.",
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
					<ModalHeader>Add New Customer</ModalHeader>
					<ModalBody className="gap-4">
						{/* Basic Information */}
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<Input
								label="Full Name"
								placeholder="Enter customer name"
								value={formData.name}
								onChange={(e) => handleInputChange("name", e.target.value)}
								isRequired
							/>
							<Input
								type="email"
								label="Email"
								placeholder="customer@example.com"
								value={formData.email}
								onChange={(e) => handleInputChange("email", e.target.value)}
								isRequired
							/>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<Input
								type="tel"
								label="Phone"
								placeholder="+1 (555) 123-4567"
								value={formData.phone}
								onChange={(e) => handleInputChange("phone", e.target.value)}
								isRequired
							/>
							<Select
								label="Customer Type"
								selectedKeys={[formData.customerType]}
								onSelectionChange={(keys) =>
									handleInputChange(
										"customerType",
										Array.from(keys)[0] as string,
									)
								}
								isRequired
							>
								<SelectItem key="individual">Individual</SelectItem>
								<SelectItem key="business">Business</SelectItem>
								<SelectItem key="government">Government</SelectItem>
								<SelectItem key="nonprofit">Non-profit</SelectItem>
							</Select>
						</div>

						{/* Business Information (if business) */}
						{formData.customerType === "business" && (
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<Input
									label="Business Name"
									placeholder="Enter business name"
									value={formData.businessName}
									onChange={(e) =>
										handleInputChange("businessName", e.target.value)
									}
								/>
								<Input
									label="Tax ID"
									placeholder="Enter tax identification number"
									value={formData.taxId}
									onChange={(e) => handleInputChange("taxId", e.target.value)}
								/>
							</div>
						)}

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
									placeholder="Apartment, suite, etc. (optional)"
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

						{/* Emergency Contact */}
						<div className="space-y-4">
							<h4 className="text-sm font-medium text-foreground">
								Emergency Contact
							</h4>
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<Input
									label="Contact Name"
									placeholder="Enter emergency contact name"
									value={formData.emergencyContact.name}
									onChange={(e) =>
										handleInputChange("emergencyContact.name", e.target.value)
									}
								/>
								<Input
									type="tel"
									label="Contact Phone"
									placeholder="+1 (555) 123-4567"
									value={formData.emergencyContact.phone}
									onChange={(e) =>
										handleInputChange("emergencyContact.phone", e.target.value)
									}
								/>
							</div>
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<Input
									type="email"
									label="Contact Email"
									placeholder="contact@example.com"
									value={formData.emergencyContact.email}
									onChange={(e) =>
										handleInputChange("emergencyContact.email", e.target.value)
									}
								/>
								<Input
									label="Relationship"
									placeholder="e.g., Spouse, Parent, Friend"
									value={formData.emergencyContact.relationship}
									onChange={(e) =>
										handleInputChange(
											"emergencyContact.relationship",
											e.target.value,
										)
									}
								/>
							</div>
						</div>

						{/* Preferences */}
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<Select
								label="Preferred Contact Method"
								selectedKeys={[formData.preferredContact]}
								onSelectionChange={(keys) =>
									handleInputChange(
										"preferredContact",
										Array.from(keys)[0] as string,
									)
								}
							>
								<SelectItem key="email">Email</SelectItem>
								<SelectItem key="phone">Phone</SelectItem>
								<SelectItem key="sms">SMS</SelectItem>
								<SelectItem key="mail">Physical Mail</SelectItem>
							</Select>
						</div>

						{/* Notes */}
						<Textarea
							label="Notes"
							placeholder="Additional notes about the customer..."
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
							{isLoading ? "Creating..." : "Create Customer"}
						</Button>
					</ModalFooter>
				</form>
			</ModalContent>
		</Modal>
	);
}
