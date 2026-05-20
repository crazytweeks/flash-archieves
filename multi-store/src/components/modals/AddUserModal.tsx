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
import { Switch } from "@heroui/switch";
import { Tab, Tabs } from "@heroui/tabs";
import { addToast } from "@heroui/toast";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface AddUserModalProps {
	isOpen: boolean;
	onClose: () => void;
}

type UserType = "customer" | "vendor" | "service-user";

interface CustomerForm {
	name: string;
	email: string;
	phone: string;
	alternatePhone: string;
	customerType: string;
	address: {
		line1: string;
		line2: string;
		city: string;
		state: string;
		zipCode: string;
		country: string;
	};
	notes: string;
}

interface VendorForm {
	name: string;
	code: string;
	email: string;
	phone: string;
	address: {
		line1: string;
		line2: string;
		city: string;
		state: string;
		zip: string;
		country: string;
	};
	taxId: string;
	isActive: boolean;
	notes: string;
}

interface ServiceUserForm {
	name: string;
	email: string;
	phone: string;
	employeeId: string;
	specializations: string[];
	skillLevel: string;
	notes: string;
}

const customerTypeOptions = [
	{ value: "individual", label: "Individual" },
	{ value: "business", label: "Business" },
	{ value: "corporate", label: "Corporate" },
	{ value: "government", label: "Government" },
	{ value: "educational", label: "Educational" },
	{ value: "non-profit", label: "Non-Profit" },
];

const skillLevelOptions = [
	{ value: "junior", label: "Junior" },
	{ value: "senior", label: "Senior" },
	{ value: "expert", label: "Expert" },
	{ value: "specialist", label: "Specialist" },
	{ value: "lead", label: "Lead" },
];

const specializationOptions = [
	{ value: "laptops", label: "Laptops" },
	{ value: "desktops", label: "Desktops" },
	{ value: "mobiles", label: "Mobile Devices" },
	{ value: "tablets", label: "Tablets" },
	{ value: "printers", label: "Printers" },
	{ value: "networking", label: "Networking" },
	{ value: "gaming", label: "Gaming Systems" },
	{ value: "av-equipment", label: "AV Equipment" },
	{ value: "data-recovery", label: "Data Recovery" },
	{ value: "software", label: "Software" },
	{ value: "diagnostics", label: "Diagnostics" },
	{ value: "components", label: "Components" },
	{ value: "liquid-damage", label: "Liquid Damage" },
	{ value: "screen-repair", label: "Screen Repair" },
	{ value: "motherboard", label: "Motherboard" },
];

export default function AddUserModal({ isOpen, onClose }: AddUserModalProps) {
	const router = useRouter();
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [activeTab, setActiveTab] = useState<UserType>("customer");

	const [customerData, setCustomerData] = useState<CustomerForm>({
		name: "",
		email: "",
		phone: "",
		alternatePhone: "",
		customerType: "individual",
		address: {
			line1: "",
			line2: "",
			city: "",
			state: "",
			zipCode: "",
			country: "",
		},
		notes: "",
	});

	const [vendorData, setVendorData] = useState<VendorForm>({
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
			country: "",
		},
		taxId: "",
		isActive: true,
		notes: "",
	});

	const [serviceUserData, setServiceUserData] = useState<ServiceUserForm>({
		name: "",
		email: "",
		phone: "",
		employeeId: "",
		specializations: [],
		skillLevel: "junior",
		notes: "",
	});

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsSubmitting(true);

		try {
			let endpoint = "";
			let data = {};

			switch (activeTab) {
				case "customer":
					endpoint = "/api/customers";
					data = customerData;
					break;
				case "vendor":
					endpoint = "/api/vendors";
					data = vendorData;
					break;
				case "service-user":
					endpoint = "/api/service-users";
					data = serviceUserData;
					break;
			}

			const response = await fetch(endpoint, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(data),
			});

			if (response.ok) {
				addToast({
					title: "Success",
					description: `${activeTab.charAt(0).toUpperCase() + activeTab.slice(1).replace("-", " ")} created successfully!`,
					color: "success",
				});
				handleClose();
				router.refresh();
			} else {
				const error = await response.json();
				addToast({
					title: "Error",
					description: error.message || `Failed to create ${activeTab}`,
					color: "danger",
				});
			}
		} catch (error) {
			console.error("Error creating user:", error);
			addToast({
				title: "Error",
				description: "Network error occurred",
				color: "danger",
			});
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleClose = () => {
		setCustomerData({
			name: "",
			email: "",
			phone: "",
			alternatePhone: "",
			customerType: "individual",
			address: {
				line1: "",
				line2: "",
				city: "",
				state: "",
				zipCode: "",
				country: "",
			},
			notes: "",
		});
		setVendorData({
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
				country: "",
			},
			taxId: "",
			isActive: true,
			notes: "",
		});
		setServiceUserData({
			name: "",
			email: "",
			phone: "",
			employeeId: "",
			specializations: [],
			skillLevel: "junior",
			notes: "",
		});
		onClose();
	};

	return (
		<Modal
			isOpen={isOpen}
			onClose={handleClose}
			size="4xl"
			scrollBehavior="inside"
		>
			<ModalContent>
				<form onSubmit={handleSubmit}>
					<ModalHeader className="flex flex-col gap-1">
						<h2 className="text-xl font-semibold">Add New User</h2>
						<p className="text-sm text-default-500">
							Choose user type and fill in the details
						</p>
					</ModalHeader>

					<ModalBody className="gap-6">
						<Tabs
							selectedKey={activeTab}
							onSelectionChange={(key) => setActiveTab(key as UserType)}
							variant="bordered"
						>
							<Tab key="customer" title="Customer">
								<div className="space-y-4 pt-4">
									{/* Customer Basic Info */}
									<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
										<Input
											label="Full Name"
											placeholder="Enter customer name"
											isRequired
											value={customerData.name}
											onChange={(e) =>
												setCustomerData({
													...customerData,
													name: e.target.value,
												})
											}
										/>
										<Input
											label="Email"
											placeholder="customer@email.com"
											type="email"
											isRequired
											value={customerData.email}
											onChange={(e) =>
												setCustomerData({
													...customerData,
													email: e.target.value,
												})
											}
										/>
									</div>

									<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
										<Input
											label="Phone"
											placeholder="+1 (555) 123-4567"
											isRequired
											value={customerData.phone}
											onChange={(e) =>
												setCustomerData({
													...customerData,
													phone: e.target.value,
												})
											}
										/>
										<Input
											label="Alternate Phone"
											placeholder="+1 (555) 987-6543"
											value={customerData.alternatePhone}
											onChange={(e) =>
												setCustomerData({
													...customerData,
													alternatePhone: e.target.value,
												})
											}
										/>
									</div>

									<Select
										label="Customer Type"
										placeholder="Select customer type"
										selectedKeys={[customerData.customerType]}
										onSelectionChange={(keys) => {
											const value = Array.from(keys)[0] as string;
											setCustomerData({ ...customerData, customerType: value });
										}}
									>
										{customerTypeOptions.map((option) => (
											<SelectItem key={option.value}>{option.label}</SelectItem>
										))}
									</Select>

									{/* Address Fields */}
									<div className="space-y-4">
										<h4 className="font-medium text-foreground">
											Address Information
										</h4>
										<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
											<Input
												label="Address Line 1"
												placeholder="Street address"
												value={customerData.address.line1}
												onChange={(e) =>
													setCustomerData({
														...customerData,
														address: {
															...customerData.address,
															line1: e.target.value,
														},
													})
												}
											/>
											<Input
												label="Address Line 2"
												placeholder="Apt, suite, unit"
												value={customerData.address.line2}
												onChange={(e) =>
													setCustomerData({
														...customerData,
														address: {
															...customerData.address,
															line2: e.target.value,
														},
													})
												}
											/>
										</div>
										<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
											<Input
												label="City"
												placeholder="City"
												value={customerData.address.city}
												onChange={(e) =>
													setCustomerData({
														...customerData,
														address: {
															...customerData.address,
															city: e.target.value,
														},
													})
												}
											/>
											<Input
												label="State"
												placeholder="State"
												value={customerData.address.state}
												onChange={(e) =>
													setCustomerData({
														...customerData,
														address: {
															...customerData.address,
															state: e.target.value,
														},
													})
												}
											/>
											<Input
												label="ZIP Code"
												placeholder="12345"
												value={customerData.address.zipCode}
												onChange={(e) =>
													setCustomerData({
														...customerData,
														address: {
															...customerData.address,
															zipCode: e.target.value,
														},
													})
												}
											/>
										</div>
										<Input
											label="Country"
											placeholder="Country"
											value={customerData.address.country}
											onChange={(e) =>
												setCustomerData({
													...customerData,
													address: {
														...customerData.address,
														country: e.target.value,
													},
												})
											}
										/>
									</div>

									<Textarea
										label="Notes"
										placeholder="Additional customer notes..."
										value={customerData.notes}
										onChange={(e) =>
											setCustomerData({
												...customerData,
												notes: e.target.value,
											})
										}
										minRows={3}
									/>
								</div>
							</Tab>

							<Tab key="vendor" title="Vendor">
								<div className="space-y-4 pt-4">
									{/* Vendor Basic Info */}
									<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
										<Input
											label="Vendor Name"
											placeholder="Enter vendor name"
											isRequired
											value={vendorData.name}
											onChange={(e) =>
												setVendorData({ ...vendorData, name: e.target.value })
											}
										/>
										<Input
											label="Vendor Code"
											placeholder="VND-001"
											isRequired
											value={vendorData.code}
											onChange={(e) =>
												setVendorData({ ...vendorData, code: e.target.value })
											}
										/>
									</div>

									<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
										<Input
											label="Email"
											placeholder="vendor@company.com"
											type="email"
											value={vendorData.email}
											onChange={(e) =>
												setVendorData({ ...vendorData, email: e.target.value })
											}
										/>
										<Input
											label="Phone"
											placeholder="+1 (555) 123-4567"
											value={vendorData.phone}
											onChange={(e) =>
												setVendorData({ ...vendorData, phone: e.target.value })
											}
										/>
									</div>

									<Input
										label="Tax ID"
										placeholder="Tax identification number"
										value={vendorData.taxId}
										onChange={(e) =>
											setVendorData({ ...vendorData, taxId: e.target.value })
										}
									/>

									{/* Address Fields */}
									<div className="space-y-4">
										<h4 className="font-medium text-foreground">
											Address Information
										</h4>
										<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
											<Input
												label="Address Line 1"
												placeholder="Street address"
												value={vendorData.address.line1}
												onChange={(e) =>
													setVendorData({
														...vendorData,
														address: {
															...vendorData.address,
															line1: e.target.value,
														},
													})
												}
											/>
											<Input
												label="Address Line 2"
												placeholder="Apt, suite, unit"
												value={vendorData.address.line2}
												onChange={(e) =>
													setVendorData({
														...vendorData,
														address: {
															...vendorData.address,
															line2: e.target.value,
														},
													})
												}
											/>
										</div>
										<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
											<Input
												label="City"
												placeholder="City"
												value={vendorData.address.city}
												onChange={(e) =>
													setVendorData({
														...vendorData,
														address: {
															...vendorData.address,
															city: e.target.value,
														},
													})
												}
											/>
											<Input
												label="State"
												placeholder="State"
												value={vendorData.address.state}
												onChange={(e) =>
													setVendorData({
														...vendorData,
														address: {
															...vendorData.address,
															state: e.target.value,
														},
													})
												}
											/>
											<Input
												label="ZIP Code"
												placeholder="12345"
												value={vendorData.address.zip}
												onChange={(e) =>
													setVendorData({
														...vendorData,
														address: {
															...vendorData.address,
															zip: e.target.value,
														},
													})
												}
											/>
										</div>
										<Input
											label="Country"
											placeholder="Country"
											value={vendorData.address.country}
											onChange={(e) =>
												setVendorData({
													...vendorData,
													address: {
														...vendorData.address,
														country: e.target.value,
													},
												})
											}
										/>
									</div>

									<div className="flex items-center gap-4">
										<Switch
											isSelected={vendorData.isActive}
											onValueChange={(value) =>
												setVendorData({ ...vendorData, isActive: value })
											}
										>
											Active Vendor
										</Switch>
									</div>

									<Textarea
										label="Notes"
										placeholder="Additional vendor notes..."
										value={vendorData.notes}
										onChange={(e) =>
											setVendorData({ ...vendorData, notes: e.target.value })
										}
										minRows={3}
									/>
								</div>
							</Tab>

							<Tab key="service-user" title="Service User">
								<div className="space-y-4 pt-4">
									{/* Service User Basic Info */}
									<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
										<Input
											label="Full Name"
											placeholder="Enter technician name"
											isRequired
											value={serviceUserData.name}
											onChange={(e) =>
												setServiceUserData({
													...serviceUserData,
													name: e.target.value,
												})
											}
										/>
										<Input
											label="Employee ID"
											placeholder="EMP-001"
											isRequired
											value={serviceUserData.employeeId}
											onChange={(e) =>
												setServiceUserData({
													...serviceUserData,
													employeeId: e.target.value,
												})
											}
										/>
									</div>

									<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
										<Input
											label="Email"
											placeholder="technician@company.com"
											type="email"
											isRequired
											value={serviceUserData.email}
											onChange={(e) =>
												setServiceUserData({
													...serviceUserData,
													email: e.target.value,
												})
											}
										/>
										<Input
											label="Phone"
											placeholder="+1 (555) 123-4567"
											value={serviceUserData.phone}
											onChange={(e) =>
												setServiceUserData({
													...serviceUserData,
													phone: e.target.value,
												})
											}
										/>
									</div>

									<Select
										label="Skill Level"
										placeholder="Select skill level"
										selectedKeys={[serviceUserData.skillLevel]}
										onSelectionChange={(keys) => {
											const value = Array.from(keys)[0] as string;
											setServiceUserData({
												...serviceUserData,
												skillLevel: value,
											});
										}}
									>
										{skillLevelOptions.map((option) => (
											<SelectItem key={option.value}>{option.label}</SelectItem>
										))}
									</Select>

									<Select
										label="Specializations"
										placeholder="Select specializations"
										selectionMode="multiple"
										selectedKeys={new Set(serviceUserData.specializations)}
										onSelectionChange={(keys) => {
											setServiceUserData({
												...serviceUserData,
												specializations: Array.from(keys) as string[],
											});
										}}
									>
										{specializationOptions.map((option) => (
											<SelectItem key={option.value}>{option.label}</SelectItem>
										))}
									</Select>

									<Textarea
										label="Notes"
										placeholder="Additional technician notes..."
										value={serviceUserData.notes}
										onChange={(e) =>
											setServiceUserData({
												...serviceUserData,
												notes: e.target.value,
											})
										}
										minRows={3}
									/>
								</div>
							</Tab>
						</Tabs>
					</ModalBody>

					<ModalFooter>
						<Button
							color="danger"
							variant="light"
							onPress={handleClose}
							isDisabled={isSubmitting}
						>
							Cancel
						</Button>
						<Button color="primary" type="submit" isLoading={isSubmitting}>
							{isSubmitting
								? "Creating..."
								: `Create ${activeTab.charAt(0).toUpperCase() + activeTab.slice(1).replace("-", " ")}`}
						</Button>
					</ModalFooter>
				</form>
			</ModalContent>
		</Modal>
	);
}
