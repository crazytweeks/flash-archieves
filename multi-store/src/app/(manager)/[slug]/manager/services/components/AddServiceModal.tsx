"use client";

import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { Checkbox } from "@heroui/checkbox";
import { DatePicker } from "@heroui/date-picker";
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
import {
	type CalendarDate,
	parseZonedDateTime,
	type ZonedDateTime,
} from "@internationalized/date";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Customer, ServiceUser, ServiceWorkflow } from "@/payload-types";

interface AddServiceModalProps {
	isOpen: boolean;
	onClose: () => void;
	workflows?: ServiceWorkflow[];
	customers?: Customer[];
	serviceUsers?: ServiceUser[];
}

// Service type options from ServiceOrders collection config
const serviceTypeOptions = [
	{ value: "repair", label: "Repair" },
	{ value: "diagnosis", label: "Diagnosis" },
	{ value: "buyback", label: "Buyback" },
	{ value: "warranty", label: "Warranty Service" },
	{ value: "maintenance", label: "Maintenance" },
	{ value: "data-recovery", label: "Data Recovery" },
	{ value: "upgrade", label: "Upgrade" },
	{ value: "other", label: "Other" },
];

// Priority options from ServiceOrders collection config
const priorityOptions = [
	{ value: "low", label: "Low" },
	{ value: "normal", label: "Normal" },
	{ value: "high", label: "High" },
	{ value: "urgent", label: "Urgent" },
];

interface ServiceOrderForm {
	customer: string;
	serviceType: string;
	workflow: string;
	priority: string;
	deviceInfo: string;
	problemDescription: string;
	estimatedCost: string;
	expectedCompletionDate: CalendarDate | ZonedDateTime | null;
	assignedTo: string;
	isWarranty: boolean;
	warrantyExpiry: CalendarDate | ZonedDateTime | null;
	notes: string;
	internalNotes: string;
}

export default function AddServiceModal({
	isOpen,
	onClose,
	workflows = [],
	customers = [],
	serviceUsers = [],
}: AddServiceModalProps) {
	const router = useRouter();
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [formData, setFormData] = useState<ServiceOrderForm>({
		customer: "",
		serviceType: "repair",
		workflow: "",
		priority: "normal",
		deviceInfo: "",
		problemDescription: "",
		estimatedCost: "",
		expectedCompletionDate: null,
		assignedTo: "",
		isWarranty: false,
		warrantyExpiry: null,
		notes: "",
		internalNotes: "",
	});

	const handleInputChange = (
		field: keyof ServiceOrderForm,
		value: string | boolean | CalendarDate | null | ZonedDateTime,
	) => {
		setFormData((prev) => ({ ...prev, [field]: value }));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsSubmitting(true);

		try {
			const response = await fetch("/api/service-orders", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					...formData,
					estimatedCost: formData.estimatedCost
						? parseFloat(formData.estimatedCost)
						: undefined,
					expectedCompletionDate: formData.expectedCompletionDate
						? `${formData.expectedCompletionDate.year}-${String(formData.expectedCompletionDate.month).padStart(2, "0")}-${String(formData.expectedCompletionDate.day).padStart(2, "0")}`
						: undefined,
					warrantyExpiry: formData.warrantyExpiry
						? `${formData.warrantyExpiry.year}-${String(formData.warrantyExpiry.month).padStart(2, "0")}-${String(formData.warrantyExpiry.day).padStart(2, "0")}`
						: undefined,
				}),
			});

			if (response.ok) {
				addToast({
					title: "Success",
					description: "Service order created successfully!",
					color: "success",
				});
				onClose();
				// Reset form
				setFormData({
					customer: "",
					serviceType: "repair",
					workflow: "",
					priority: "normal",
					deviceInfo: "",
					problemDescription: "",
					estimatedCost: "",
					expectedCompletionDate: null,
					assignedTo: "",
					isWarranty: false,
					warrantyExpiry: null,
					notes: "",
					internalNotes: "",
				});
				// Refresh the page to show new order
				router.refresh();
			} else {
				const error = await response.json();
				addToast({
					title: "Error",
					description: error.message || "Failed to create service order",
					color: "danger",
				});
			}
		} catch (error) {
			console.error("Error creating service order:", error);
			addToast({
				title: "Error",
				description: "Failed to create service order",
				color: "danger",
			});
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<Modal isOpen={isOpen} onClose={onClose} size="3xl" scrollBehavior="inside">
			<ModalContent>
				<form onSubmit={handleSubmit}>
					<ModalHeader className="flex flex-col gap-1">
						<h2 className="text-xl font-semibold">Create New Service Order</h2>
						<p className="text-sm text-default-500">
							Fill in the details for the new service order
						</p>
					</ModalHeader>

					<ModalBody className="gap-4">
						{/* Customer and Service Type */}
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<Select
								label="Customer"
								placeholder="Select customer"
								isRequired
								selectedKeys={formData.customer ? [formData.customer] : []}
								onSelectionChange={(keys) => {
									const value = Array.from(keys)[0] as string;
									handleInputChange("customer", value);
								}}
							>
								{customers.map((customer) => (
									<SelectItem key={customer.id}>
										{customer.name} ({customer.email})
									</SelectItem>
								))}
							</Select>

							<Select
								label="Service Type"
								placeholder="Select service type"
								isRequired
								selectedKeys={[formData.serviceType]}
								onSelectionChange={(keys) => {
									const value = Array.from(keys)[0] as string;
									handleInputChange("serviceType", value);
								}}
							>
								{serviceTypeOptions.map((option) => (
									<SelectItem key={option.value}>{option.label}</SelectItem>
								))}
							</Select>
						</div>

						{/* Workflow and Priority */}
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<Select
								label="Workflow Template"
								placeholder="Select workflow (optional)"
								selectedKeys={formData.workflow ? [formData.workflow] : []}
								onSelectionChange={(keys) => {
									const value = Array.from(keys)[0] as string;
									handleInputChange("workflow", value);
								}}
							>
								{workflows.map((workflow) => (
									<SelectItem key={workflow.id}>{workflow.name}</SelectItem>
								))}
							</Select>

							<Select
								label="Priority"
								placeholder="Select priority"
								isRequired
								selectedKeys={[formData.priority]}
								onSelectionChange={(keys) => {
									const value = Array.from(keys)[0] as string;
									handleInputChange("priority", value);
								}}
							>
								{priorityOptions.map((option) => (
									<SelectItem key={option.value}>{option.label}</SelectItem>
								))}
							</Select>
						</div>

						{/* Device Info */}
						<Input
							label="Device Information"
							placeholder="Model, serial number, brand, etc."
							value={formData.deviceInfo}
							onChange={(e) => handleInputChange("deviceInfo", e.target.value)}
						/>

						{/* Problem Description */}
						<Textarea
							label="Problem Description"
							placeholder="Describe the issue reported by the customer..."
							isRequired
							value={formData.problemDescription}
							onChange={(e) =>
								handleInputChange("problemDescription", e.target.value)
							}
							minRows={3}
						/>

						{/* Cost and Completion Date */}
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<Input
								label="Estimated Cost"
								placeholder="0.00"
								type="number"
								step="0.01"
								min="0"
								startContent={
									<div className="pointer-events-none flex items-center">
										<span className="text-default-400 text-small">$</span>
									</div>
								}
								value={formData.estimatedCost}
								onChange={(e) =>
									handleInputChange("estimatedCost", e.target.value)
								}
							/>

							<DatePicker
								label="Expected Completion Date"
								defaultValue={formData.expectedCompletionDate}
								onChange={(date) =>
									handleInputChange("expectedCompletionDate", date)
								}
								hideTimeZone
								showMonthAndYearPickers
							/>
						</div>

						{/* Assigned To */}
						<Select
							label="Assign to Technician"
							placeholder="Select technician (optional)"
							selectedKeys={formData.assignedTo ? [formData.assignedTo] : []}
							onSelectionChange={(keys) => {
								const value = Array.from(keys)[0] as string;
								handleInputChange("assignedTo", value);
							}}
						>
							{serviceUsers.map((user) => (
								<SelectItem key={user.id}>
									{user.name} - {user.specializations?.join(", ")}
								</SelectItem>
							))}
						</Select>

						{/* Warranty Section */}
						<Card>
							<CardBody>
								<div className="space-y-4">
									<Checkbox
										isSelected={formData.isWarranty}
										onValueChange={(value) =>
											handleInputChange("isWarranty", value)
										}
									>
										This is a warranty service
									</Checkbox>

									{formData.isWarranty && (
										<DatePicker
											label="Warranty Expiry Date"
											value={formData.warrantyExpiry}
											onChange={(date) =>
												handleInputChange("warrantyExpiry", date)
											}
										/>
									)}
								</div>
							</CardBody>
						</Card>

						{/* Notes */}
						<div className="space-y-4">
							<Textarea
								label="Customer Notes"
								placeholder="Notes visible to customer..."
								value={formData.notes}
								onChange={(e) => handleInputChange("notes", e.target.value)}
								minRows={2}
							/>

							<Textarea
								label="Internal Notes"
								placeholder="Internal notes for team use only..."
								value={formData.internalNotes}
								onChange={(e) =>
									handleInputChange("internalNotes", e.target.value)
								}
								minRows={2}
							/>
						</div>
					</ModalBody>

					<ModalFooter>
						<Button
							color="danger"
							variant="light"
							onPress={onClose}
							isDisabled={isSubmitting}
						>
							Cancel
						</Button>
						<Button color="primary" type="submit" isLoading={isSubmitting}>
							{isSubmitting ? "Creating..." : "Create Service Order"}
						</Button>
					</ModalFooter>
				</form>
			</ModalContent>
		</Modal>
	);
}
