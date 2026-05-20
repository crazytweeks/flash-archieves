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
import { addToast } from "@heroui/toast";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Customer, ServiceUser, Vendor } from "@/payload-types";

interface EditUserModalProps {
	isOpen: boolean;
	onClose: () => void;
	user: Customer | ServiceUser | Vendor | null;
	userType: "customer" | "vendor" | "service-user";
}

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
		zipCode: string;
		country: string;
	};
	taxId: string;
	bankDetails: {
		accountNumber: string;
		routingNumber: string;
		bankName: string;
	};
	paymentTerms: string;
	isActive: boolean;
	notes: string;
}

interface ServiceUserForm {
	name: string;
	email: string;
	phone: string;
	employeeId: string;
	role: string;
	specialization: string[];
	isActive: boolean;
	notes: string;
}

const customerTypes = [
	{ key: "individual", label: "Individual" },
	{ key: "business", label: "Business" },
	{ key: "government", label: "Government" },
];

const paymentTerms = [
	{ key: "net-30", label: "Net 30" },
	{ key: "net-15", label: "Net 15" },
	{ key: "due-on-receipt", label: "Due on Receipt" },
	{ key: "cash-on-delivery", label: "Cash on Delivery" },
];

const roles = [
	{ key: "technician", label: "Technician" },
	{ key: "supervisor", label: "Supervisor" },
	{ key: "manager", label: "Manager" },
	{ key: "specialist", label: "Specialist" },
];

const specializations = [
	"Electrical",
	"Plumbing",
	"HVAC",
	"Mechanical",
	"Electronics",
	"Software",
	"Hardware",
	"Network",
	"Security",
	"Appliance Repair",
	"Automotive",
	"Industrial",
];

export default function EditUserModal({
	isOpen,
	onClose,
	user: usr,
	userType,
}: EditUserModalProps) {
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);

	const user: typeof usr & {
		[key: string]: any;
	} = usr as any;

	// Initialize form data based on user type
	const [customerForm, setCustomerForm] = useState<CustomerForm>({
		name: user?.name || "",
		email: user?.email || "",
		phone: user?.phone || "",
		alternatePhone: user?.alternatePhone || "",
		customerType: user?.customerType || "",
		address: {
			line1: user?.address?.line1 || "",
			line2: user?.address?.line2 || "",
			city: user?.address?.city || "",
			state: user?.address?.state || "",
			zipCode: user?.address?.zipCode || user?.address?.zip || "",
			country: user?.address?.country || "India",
		},
		notes: user?.notes || "",
	});

	const [vendorForm, setVendorForm] = useState<VendorForm>({
		name: user?.name || "",
		code: user?.code || "",
		email: user?.email || "",
		phone: user?.phone || "",
		address: {
			line1: user?.address?.line1 || "",
			line2: user?.address?.line2 || "",
			city: user?.address?.city || "",
			state: user?.address?.state || "",
			zipCode: user?.address?.zipCode || user?.address?.zip || "",
			country: user?.address?.country || "India",
		},
		taxId: user?.taxId || "",
		bankDetails: {
			accountNumber: user?.bankDetails?.accountNumber || "",
			routingNumber: user?.bankDetails?.routingNumber || "",
			bankName: user?.bankDetails?.bankName || "",
		},
		paymentTerms: user?.paymentTerms || "",
		isActive: user?.isActive ?? true,
		notes: user?.notes || "",
	});

	const [serviceUserForm, setServiceUserForm] = useState<ServiceUserForm>({
		name: user?.name || "",
		email: user?.email || "",
		phone: user?.phone || "",
		employeeId: user?.employeeId || "",
		role: user?.role || "",
		specialization: user?.specialization || [],
		isActive: user?.isActive ?? true,
		notes: user?.notes || "",
	});

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);

		try {
			let endpoint = "";
			let formData = {};

			switch (userType) {
				case "customer":
					endpoint = `/api/customers/${user.id}`;
					formData = customerForm;
					break;
				case "vendor":
					endpoint = `/api/vendors/${user.id}`;
					formData = vendorForm;
					break;
				case "service-user":
					endpoint = `/api/service-users/${user.id}`;
					formData = serviceUserForm;
					break;
			}

			const response = await fetch(endpoint, {
				method: "PUT",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(formData),
			});

			if (!response.ok) {
				throw new Error(`Failed to update ${userType}`);
			}

			addToast({
				title: "User Updated",
				description: `${userType} has been updated successfully.`,
				color: "success",
			});

			router.refresh();
			onClose();
		} catch (error) {
			console.error(`Error updating ${userType}:`, error);
			addToast({
				title: "Error",
				description: `Failed to update ${userType}. Please try again.`,
				color: "danger",
			});
		} finally {
			setIsLoading(false);
		}
	};

	const renderCustomerForm = () => (
		<div className="space-y-4">
			<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
				<Input
					label="Name"
					value={customerForm.name}
					onChange={(e) =>
						setCustomerForm({ ...customerForm, name: e.target.value })
					}
					isRequired
				/>
				<Input
					type="email"
					label="Email"
					value={customerForm.email}
					onChange={(e) =>
						setCustomerForm({ ...customerForm, email: e.target.value })
					}
					isRequired
				/>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
				<Input
					type="tel"
					label="Phone"
					value={customerForm.phone}
					onChange={(e) =>
						setCustomerForm({ ...customerForm, phone: e.target.value })
					}
					isRequired
				/>
				<Input
					type="tel"
					label="Alternate Phone"
					value={customerForm.alternatePhone}
					onChange={(e) =>
						setCustomerForm({
							...customerForm,
							alternatePhone: e.target.value,
						})
					}
				/>
			</div>

			<Select
				label="Customer Type"
				selectedKeys={
					customerForm.customerType ? [customerForm.customerType] : []
				}
				onSelectionChange={(keys) =>
					setCustomerForm({
						...customerForm,
						customerType: Array.from(keys)[0] as string,
					})
				}
				isRequired
			>
				{customerTypes.map((type) => (
					<SelectItem key={type.key}>{type.label}</SelectItem>
				))}
			</Select>

			<div className="space-y-4">
				<h4 className="text-lg font-medium text-foreground">Address</h4>
				<div className="grid grid-cols-1 gap-4">
					<Input
						label="Address Line 1"
						value={customerForm.address.line1}
						onChange={(e) =>
							setCustomerForm({
								...customerForm,
								address: { ...customerForm.address, line1: e.target.value },
							})
						}
					/>
					<Input
						label="Address Line 2"
						value={customerForm.address.line2}
						onChange={(e) =>
							setCustomerForm({
								...customerForm,
								address: { ...customerForm.address, line2: e.target.value },
							})
						}
					/>
					<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
						<Input
							label="City"
							value={customerForm.address.city}
							onChange={(e) =>
								setCustomerForm({
									...customerForm,
									address: { ...customerForm.address, city: e.target.value },
								})
							}
						/>
						<Input
							label="State"
							value={customerForm.address.state}
							onChange={(e) =>
								setCustomerForm({
									...customerForm,
									address: { ...customerForm.address, state: e.target.value },
								})
							}
						/>
						<Input
							label="ZIP Code"
							value={customerForm.address.zipCode}
							onChange={(e) =>
								setCustomerForm({
									...customerForm,
									address: { ...customerForm.address, zipCode: e.target.value },
								})
							}
						/>
					</div>
					<Input
						label="Country"
						value={customerForm.address.country}
						onChange={(e) =>
							setCustomerForm({
								...customerForm,
								address: { ...customerForm.address, country: e.target.value },
							})
						}
					/>
				</div>
			</div>

			<Textarea
				label="Notes"
				value={customerForm.notes}
				onChange={(e) =>
					setCustomerForm({ ...customerForm, notes: e.target.value })
				}
				minRows={3}
			/>
		</div>
	);

	const renderVendorForm = () => (
		<div className="space-y-4">
			<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
				<Input
					label="Name"
					value={vendorForm.name}
					onChange={(e) =>
						setVendorForm({ ...vendorForm, name: e.target.value })
					}
					isRequired
				/>
				<Input
					label="Vendor Code"
					value={vendorForm.code}
					onChange={(e) =>
						setVendorForm({ ...vendorForm, code: e.target.value })
					}
					isRequired
				/>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
				<Input
					type="email"
					label="Email"
					value={vendorForm.email}
					onChange={(e) =>
						setVendorForm({ ...vendorForm, email: e.target.value })
					}
					isRequired
				/>
				<Input
					type="tel"
					label="Phone"
					value={vendorForm.phone}
					onChange={(e) =>
						setVendorForm({ ...vendorForm, phone: e.target.value })
					}
					isRequired
				/>
			</div>

			<div className="space-y-4">
				<h4 className="text-lg font-medium text-foreground">Address</h4>
				<div className="grid grid-cols-1 gap-4">
					<Input
						label="Address Line 1"
						value={vendorForm.address.line1}
						onChange={(e) =>
							setVendorForm({
								...vendorForm,
								address: { ...vendorForm.address, line1: e.target.value },
							})
						}
					/>
					<Input
						label="Address Line 2"
						value={vendorForm.address.line2}
						onChange={(e) =>
							setVendorForm({
								...vendorForm,
								address: { ...vendorForm.address, line2: e.target.value },
							})
						}
					/>
					<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
						<Input
							label="City"
							value={vendorForm.address.city}
							onChange={(e) =>
								setVendorForm({
									...vendorForm,
									address: { ...vendorForm.address, city: e.target.value },
								})
							}
						/>
						<Input
							label="State"
							value={vendorForm.address.state}
							onChange={(e) =>
								setVendorForm({
									...vendorForm,
									address: { ...vendorForm.address, state: e.target.value },
								})
							}
						/>
						<Input
							label="ZIP Code"
							value={vendorForm.address.zipCode}
							onChange={(e) =>
								setVendorForm({
									...vendorForm,
									address: { ...vendorForm.address, zipCode: e.target.value },
								})
							}
						/>
					</div>
					<Input
						label="Country"
						value={vendorForm.address.country}
						onChange={(e) =>
							setVendorForm({
								...vendorForm,
								address: { ...vendorForm.address, country: e.target.value },
							})
						}
					/>
				</div>
			</div>

			<Input
				label="Tax ID"
				value={vendorForm.taxId}
				onChange={(e) =>
					setVendorForm({ ...vendorForm, taxId: e.target.value })
				}
			/>

			<div className="space-y-4">
				<h4 className="text-lg font-medium text-foreground">Bank Details</h4>
				<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
					<Input
						label="Account Number"
						value={vendorForm.bankDetails.accountNumber}
						onChange={(e) =>
							setVendorForm({
								...vendorForm,
								bankDetails: {
									...vendorForm.bankDetails,
									accountNumber: e.target.value,
								},
							})
						}
					/>
					<Input
						label="Routing Number"
						value={vendorForm.bankDetails.routingNumber}
						onChange={(e) =>
							setVendorForm({
								...vendorForm,
								bankDetails: {
									...vendorForm.bankDetails,
									routingNumber: e.target.value,
								},
							})
						}
					/>
				</div>
				<Input
					label="Bank Name"
					value={vendorForm.bankDetails.bankName}
					onChange={(e) =>
						setVendorForm({
							...vendorForm,
							bankDetails: {
								...vendorForm.bankDetails,
								bankName: e.target.value,
							},
						})
					}
				/>
			</div>

			<Select
				label="Payment Terms"
				selectedKeys={vendorForm.paymentTerms ? [vendorForm.paymentTerms] : []}
				onSelectionChange={(keys) =>
					setVendorForm({
						...vendorForm,
						paymentTerms: Array.from(keys)[0] as string,
					})
				}
			>
				{paymentTerms.map((term) => (
					<SelectItem key={term.key}>{term.label}</SelectItem>
				))}
			</Select>

			<Switch
				isSelected={vendorForm.isActive}
				onValueChange={(value) =>
					setVendorForm({ ...vendorForm, isActive: value })
				}
			>
				Active
			</Switch>

			<Textarea
				label="Notes"
				value={vendorForm.notes}
				onChange={(e) =>
					setVendorForm({ ...vendorForm, notes: e.target.value })
				}
				minRows={3}
			/>
		</div>
	);

	const renderServiceUserForm = () => (
		<div className="space-y-4">
			<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
				<Input
					label="Name"
					value={serviceUserForm.name}
					onChange={(e) =>
						setServiceUserForm({ ...serviceUserForm, name: e.target.value })
					}
					isRequired
				/>
				<Input
					type="email"
					label="Email"
					value={serviceUserForm.email}
					onChange={(e) =>
						setServiceUserForm({ ...serviceUserForm, email: e.target.value })
					}
					isRequired
				/>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
				<Input
					type="tel"
					label="Phone"
					value={serviceUserForm.phone}
					onChange={(e) =>
						setServiceUserForm({ ...serviceUserForm, phone: e.target.value })
					}
					isRequired
				/>
				<Input
					label="Employee ID"
					value={serviceUserForm.employeeId}
					onChange={(e) =>
						setServiceUserForm({
							...serviceUserForm,
							employeeId: e.target.value,
						})
					}
					isRequired
				/>
			</div>

			<Select
				label="Role"
				selectedKeys={serviceUserForm.role ? [serviceUserForm.role] : []}
				onSelectionChange={(keys) =>
					setServiceUserForm({
						...serviceUserForm,
						role: Array.from(keys)[0] as string,
					})
				}
				isRequired
			>
				{roles.map((role) => (
					<SelectItem key={role.key}>{role.label}</SelectItem>
				))}
			</Select>

			<Select
				label="Specialization"
				selectedKeys={serviceUserForm.specialization}
				onSelectionChange={(keys) =>
					setServiceUserForm({
						...serviceUserForm,
						specialization: Array.from(keys) as string[],
					})
				}
				selectionMode="multiple"
			>
				{specializations.map((spec) => (
					<SelectItem key={spec}>{spec}</SelectItem>
				))}
			</Select>

			<Switch
				isSelected={serviceUserForm.isActive}
				onValueChange={(value) =>
					setServiceUserForm({ ...serviceUserForm, isActive: value })
				}
			>
				Active
			</Switch>

			<Textarea
				label="Notes"
				value={serviceUserForm.notes}
				onChange={(e) =>
					setServiceUserForm({ ...serviceUserForm, notes: e.target.value })
				}
				minRows={3}
			/>
		</div>
	);

	const renderForm = () => {
		switch (userType) {
			case "customer":
				return renderCustomerForm();
			case "vendor":
				return renderVendorForm();
			case "service-user":
				return renderServiceUserForm();
			default:
				return null;
		}
	};

	const getTitle = () => {
		switch (userType) {
			case "customer":
				return "Edit Customer";
			case "vendor":
				return "Edit Vendor";
			case "service-user":
				return "Edit Service User";
			default:
				return "Edit User";
		}
	};

	return (
		<Modal isOpen={isOpen} onClose={onClose} size="5xl" scrollBehavior="inside">
			<ModalContent>
				<form onSubmit={handleSubmit}>
					<ModalHeader>
						<h3 className="text-xl font-semibold">{getTitle()}</h3>
					</ModalHeader>
					<ModalBody>{renderForm()}</ModalBody>
					<ModalFooter>
						<Button color="danger" variant="light" onPress={onClose}>
							Cancel
						</Button>
						<Button color="primary" type="submit" isLoading={isLoading}>
							Update {userType.replace("-", " ")}
						</Button>
					</ModalFooter>
				</form>
			</ModalContent>
		</Modal>
	);
}
