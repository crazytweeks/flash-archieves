"use client";

import { Button } from "@heroui/button";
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
import { Switch } from "@heroui/switch";
import { addToast } from "@heroui/toast";
import type { CalendarDate } from "@internationalized/date";
import { parseDate } from "@internationalized/date";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { ServiceOrder, ServiceUser } from "@/payload-types";

interface Customer {
	id: string;
	name: string;
}

interface EditServiceModalProps {
	isOpen: boolean;
	onClose: () => void;
	serviceOrder: Partial<ServiceOrder>;
	customers: Customer[];
	serviceUsers: ServiceUser[];
}

interface ServiceForm {
	serviceNumber: string;
	serviceType: string;
	priority: string;
	status: string;
	customer: string;
	assignedTo: string;
	description: string;
	issueReported: string;
	diagnostics: string;
	solutionProvided: string;
	workDone: string;
	partsUsed: string;
	laborCost: string;
	partsCost: string;
	totalCost: string;
	taxAmount: string;
	grandTotal: string;
	completionDate: CalendarDate | null;
	warrantyDate: CalendarDate | null;
	notes: string;
	isWarrantyService: boolean;
	isUnderContract: boolean;
	isRecurring: boolean;
}

const serviceTypes = [
	{ key: "repair", label: "Repair" },
	{ key: "maintenance", label: "Maintenance" },
	{ key: "installation", label: "Installation" },
	{ key: "inspection", label: "Inspection" },
	{ key: "consultation", label: "Consultation" },
	{ key: "training", label: "Training" },
	{ key: "support", label: "Support" },
	{ key: "other", label: "Other" },
];

const priorities = [
	{ key: "low", label: "Low" },
	{ key: "normal", label: "Normal" },
	{ key: "high", label: "High" },
	{ key: "urgent", label: "Urgent" },
];

const statuses = [
	{ key: "received", label: "Received" },
	{ key: "assigned", label: "Assigned" },
	{ key: "in-progress", label: "In Progress" },
	{ key: "awaiting-approval", label: "Awaiting Approval" },
	{ key: "approved", label: "Approved" },
	{ key: "completed", label: "Completed" },
	{ key: "on-hold", label: "On Hold" },
	{ key: "cancelled", label: "Cancelled" },
];

export default function EditServiceModal({
	isOpen,
	onClose,
	serviceOrder,
	customers,
	serviceUsers,
}: EditServiceModalProps) {
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);
	const [formData, setFormData] = useState<ServiceForm>({
		serviceNumber: "",
		serviceType: "",
		priority: "",
		status: "",
		customer: "",
		assignedTo: "",
		description: "",
		issueReported: "",
		diagnostics: "",
		solutionProvided: "",
		workDone: "",
		partsUsed: "",
		laborCost: "",
		partsCost: "",
		totalCost: "",
		taxAmount: "",
		grandTotal: "",
		completionDate: null,
		warrantyDate: null,
		notes: "",
		isWarrantyService: false,
		isUnderContract: false,
		isRecurring: false,
	});

	// Helper function to safely get property with fallback
	const getServiceProperty = useCallback(
		(obj: Record<string, unknown>, key: string, fallback: unknown = "") => {
			return obj && typeof obj === "object" && key in obj ? obj[key] : fallback;
		},
		[],
	);

	// Populate form when serviceOrder changes
	useEffect(() => {
		if (serviceOrder) {
			const customerId =
				typeof serviceOrder.customer === "object"
					? serviceOrder.customer?.id
					: serviceOrder.customer;
			const assignedToId =
				typeof serviceOrder.assignedTo === "object"
					? serviceOrder.assignedTo?.id
					: serviceOrder.assignedTo;

			const extendedServiceOrder = serviceOrder as ServiceOrder &
				Record<string, unknown>;

			setFormData({
				serviceNumber: serviceOrder.serviceNumber || "",
				serviceType: serviceOrder.serviceType || "",
				priority: serviceOrder.priority || "",
				status: serviceOrder.status || "",
				customer: customerId || "",
				assignedTo: assignedToId || "",
				description: serviceOrder.problemDescription || "",
				issueReported: serviceOrder.problemDescription || "",
				diagnostics: serviceOrder.internalNotes || "",
				solutionProvided: serviceOrder.notes || "",
				workDone: serviceOrder.notes || "",
				partsUsed: getServiceProperty(
					extendedServiceOrder,
					"partsUsed",
					"",
				) as string,
				laborCost: serviceOrder.estimatedCost?.toString() || "",
				partsCost:
					(
						getServiceProperty(extendedServiceOrder, "partsCost", 0) as number
					)?.toString() || "0",
				totalCost: serviceOrder.actualAmount?.toString() || "",
				taxAmount:
					(
						getServiceProperty(extendedServiceOrder, "taxAmount", 0) as number
					)?.toString() || "0",
				grandTotal: serviceOrder.actualAmount?.toString() || "",
				completionDate: serviceOrder.actualCompletionDate
					? parseDate(serviceOrder.actualCompletionDate.split("T")[0])
					: null,
				warrantyDate: serviceOrder.warrantyExpiry
					? parseDate(serviceOrder.warrantyExpiry.split("T")[0])
					: null,
				notes: serviceOrder.notes || "",
				isWarrantyService: serviceOrder.isWarranty || false,
				isUnderContract: getServiceProperty(
					extendedServiceOrder,
					"isUnderContract",
					false,
				) as boolean,
				isRecurring: getServiceProperty(
					extendedServiceOrder,
					"isRecurring",
					false,
				) as boolean,
			});
		}
	}, [serviceOrder, getServiceProperty]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);

		try {
			const response = await fetch(`/api/service-orders/${serviceOrder.id}`, {
				method: "PUT",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					...formData,
					completionDate: formData.completionDate?.toString(),
					warrantyDate: formData.warrantyDate?.toString(),
					laborCost: formData.laborCost ? parseFloat(formData.laborCost) : 0,
					partsCost: formData.partsCost ? parseFloat(formData.partsCost) : 0,
					totalCost: formData.totalCost ? parseFloat(formData.totalCost) : 0,
					taxAmount: formData.taxAmount ? parseFloat(formData.taxAmount) : 0,
					grandTotal: formData.grandTotal ? parseFloat(formData.grandTotal) : 0,
				}),
			});

			if (!response.ok) {
				throw new Error("Failed to update service order");
			}

			addToast({
				title: "Service Order Updated",
				description: `Service order ${formData.serviceNumber} has been updated successfully.`,
				color: "success",
			});

			router.refresh();
			onClose();
		} catch (error) {
			console.error("Error updating service order:", error);
			addToast({
				title: "Error",
				description: "Failed to update service order. Please try again.",
				color: "danger",
			});
		} finally {
			setIsLoading(false);
		}
	};

	const calculateTotals = useCallback(() => {
		const laborCost = parseFloat(formData.laborCost) || 0;
		const partsCost = parseFloat(formData.partsCost) || 0;
		const totalCost = laborCost + partsCost;
		const taxAmount = totalCost * 0.18; // 18% tax
		const grandTotal = totalCost + taxAmount;

		setFormData((prev) => ({
			...prev,
			totalCost: totalCost.toString(),
			taxAmount: taxAmount.toString(),
			grandTotal: grandTotal.toString(),
		}));
	}, [formData.laborCost, formData.partsCost]);

	useEffect(() => {
		calculateTotals();
	}, [calculateTotals]);

	return (
		<Modal isOpen={isOpen} onClose={onClose} size="5xl" scrollBehavior="inside">
			<ModalContent>
				<form onSubmit={handleSubmit}>
					<ModalHeader>
						<h3 className="text-xl font-semibold">
							Edit Service Order - {formData.serviceNumber}
						</h3>
					</ModalHeader>
					<ModalBody className="space-y-4">
						{/* Basic Information */}
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<Input
								label="Service Number"
								value={formData.serviceNumber}
								onChange={(e) =>
									setFormData((prev) => ({
										...prev,
										serviceNumber: e.target.value,
									}))
								}
								isRequired
							/>
							<Select
								label="Service Type"
								selectedKeys={
									formData.serviceType ? [formData.serviceType] : []
								}
								onSelectionChange={(keys) =>
									setFormData((prev) => ({
										...prev,
										serviceType: Array.from(keys)[0] as string,
									}))
								}
								isRequired
							>
								{serviceTypes.map((type) => (
									<SelectItem key={type.key}>{type.label}</SelectItem>
								))}
							</Select>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<Select
								label="Priority"
								selectedKeys={formData.priority ? [formData.priority] : []}
								onSelectionChange={(keys) =>
									setFormData((prev) => ({
										...prev,
										priority: Array.from(keys)[0] as string,
									}))
								}
								isRequired
							>
								{priorities.map((priority) => (
									<SelectItem key={priority.key}>{priority.label}</SelectItem>
								))}
							</Select>
							<Select
								label="Status"
								selectedKeys={formData.status ? [formData.status] : []}
								onSelectionChange={(keys) =>
									setFormData((prev) => ({
										...prev,
										status: Array.from(keys)[0] as string,
									}))
								}
								isRequired
							>
								{statuses.map((status) => (
									<SelectItem key={status.key}>{status.label}</SelectItem>
								))}
							</Select>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<Select
								label="Customer"
								selectedKeys={formData.customer ? [formData.customer] : []}
								onSelectionChange={(keys) =>
									setFormData((prev) => ({
										...prev,
										customer: Array.from(keys)[0] as string,
									}))
								}
								isRequired
							>
								{customers.map((customer) => (
									<SelectItem key={customer.id}>{customer.name}</SelectItem>
								))}
							</Select>
							<Select
								label="Assigned To"
								selectedKeys={formData.assignedTo ? [formData.assignedTo] : []}
								onSelectionChange={(keys) =>
									setFormData((prev) => ({
										...prev,
										assignedTo: Array.from(keys)[0] as string,
									}))
								}
							>
								{serviceUsers.map((user) => (
									<SelectItem key={user.id}>{user.name}</SelectItem>
								))}
							</Select>
						</div>

						<Textarea
							label="Description"
							value={formData.description}
							onChange={(e) =>
								setFormData((prev) => ({
									...prev,
									description: e.target.value,
								}))
							}
							minRows={2}
						/>

						<Textarea
							label="Issue Reported"
							value={formData.issueReported}
							onChange={(e) =>
								setFormData((prev) => ({
									...prev,
									issueReported: e.target.value,
								}))
							}
							minRows={2}
						/>

						<Textarea
							label="Diagnostics"
							value={formData.diagnostics}
							onChange={(e) =>
								setFormData((prev) => ({
									...prev,
									diagnostics: e.target.value,
								}))
							}
							minRows={2}
						/>

						<Textarea
							label="Solution Provided"
							value={formData.solutionProvided}
							onChange={(e) =>
								setFormData((prev) => ({
									...prev,
									solutionProvided: e.target.value,
								}))
							}
							minRows={2}
						/>

						<Textarea
							label="Work Done"
							value={formData.workDone}
							onChange={(e) =>
								setFormData((prev) => ({
									...prev,
									workDone: e.target.value,
								}))
							}
							minRows={2}
						/>

						<Textarea
							label="Parts Used"
							value={formData.partsUsed}
							onChange={(e) =>
								setFormData((prev) => ({
									...prev,
									partsUsed: e.target.value,
								}))
							}
							minRows={2}
						/>

						{/* Cost Information */}
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<Input
								type="number"
								label="Labor Cost"
								value={formData.laborCost}
								onChange={(e) =>
									setFormData((prev) => ({
										...prev,
										laborCost: e.target.value,
									}))
								}
								startContent="₹"
								step="0.01"
							/>
							<Input
								type="number"
								label="Parts Cost"
								value={formData.partsCost}
								onChange={(e) =>
									setFormData((prev) => ({
										...prev,
										partsCost: e.target.value,
									}))
								}
								startContent="₹"
								step="0.01"
							/>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
							<Input
								type="number"
								label="Total Cost"
								value={formData.totalCost}
								isReadOnly
								startContent="₹"
								step="0.01"
							/>
							<Input
								type="number"
								label="Tax Amount"
								value={formData.taxAmount}
								isReadOnly
								startContent="₹"
								step="0.01"
							/>
							<Input
								type="number"
								label="Grand Total"
								value={formData.grandTotal}
								isReadOnly
								startContent="₹"
								step="0.01"
							/>
						</div>

						{/* Dates */}
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<DatePicker
								label="Completion Date"
								value={formData.completionDate}
								onChange={(date) =>
									setFormData((prev) => ({
										...prev,
										completionDate: date,
									}))
								}
							/>
							<DatePicker
								label="Warranty Date"
								value={formData.warrantyDate}
								onChange={(date) =>
									setFormData((prev) => ({
										...prev,
										warrantyDate: date,
									}))
								}
							/>
						</div>

						<Textarea
							label="Notes"
							value={formData.notes}
							onChange={(e) =>
								setFormData((prev) => ({
									...prev,
									notes: e.target.value,
								}))
							}
							minRows={2}
						/>

						{/* Switches */}
						<div className="flex flex-col gap-4">
							<Switch
								isSelected={formData.isWarrantyService}
								onValueChange={(value) =>
									setFormData((prev) => ({
										...prev,
										isWarrantyService: value,
									}))
								}
							>
								Warranty Service
							</Switch>
							<Switch
								isSelected={formData.isUnderContract}
								onValueChange={(value) =>
									setFormData((prev) => ({
										...prev,
										isUnderContract: value,
									}))
								}
							>
								Under Contract
							</Switch>
							<Switch
								isSelected={formData.isRecurring}
								onValueChange={(value) =>
									setFormData((prev) => ({
										...prev,
										isRecurring: value,
									}))
								}
							>
								Recurring Service
							</Switch>
						</div>
					</ModalBody>
					<ModalFooter>
						<Button color="danger" variant="light" onPress={onClose}>
							Cancel
						</Button>
						<Button color="primary" type="submit" isLoading={isLoading}>
							Update Service Order
						</Button>
					</ModalFooter>
				</form>
			</ModalContent>
		</Modal>
	);
}
