"use client";

import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { addToast } from "@heroui/toast";
import { Edit, Phone, Trash2, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import EditServiceModal from "@/components/modals/EditServiceModal";
import type { Customer, ServiceOrder, ServiceUser } from "@/payload-types";
import { extractObject } from "@/utils/extractObject";

interface ServiceDetailsClientProps {
	initialServiceOrder: Partial<ServiceOrder>;
	initialCustomers: Customer[];
	initialServiceUsers: ServiceUser[];
	slug: string;
}

const statusColors = {
	pending: "warning",
	"in-progress": "primary",
	completed: "success",
	cancelled: "danger",
	"on-hold": "default",
} as const;

const priorityColors = {
	low: "default",
	medium: "warning",
	high: "danger",
	urgent: "danger",
} as const;

export default function ServiceDetailsClient({
	initialServiceOrder,
	slug,
}: ServiceDetailsClientProps) {
	const router = useRouter();
	const [serviceOrder] = useState(initialServiceOrder);
	const [showEditModal, setShowEditModal] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);

	const handleDelete = async () => {
		if (
			!confirm(
				`Are you sure you want to delete service order #${serviceOrder.id}?`,
			)
		) {
			return;
		}

		setIsDeleting(true);

		try {
			const response = await fetch(`/api/service-orders/${serviceOrder.id}`, {
				method: "DELETE",
			});

			if (!response.ok) {
				throw new Error("Failed to delete service order");
			}

			addToast({
				title: "Success",
				description: "Service order deleted successfully",
				color: "success",
			});

			router.push("/manager/services");
		} catch (error) {
			console.error("Error deleting service order:", error);
			addToast({
				title: "Error",
				description: "Failed to delete service order",
				color: "danger",
			});
		} finally {
			setIsDeleting(false);
		}
	};

	const formatCurrency = (amount: number | null | undefined) => {
		if (!amount) return "$0.00";
		return `$${amount.toFixed(2)}`;
	};

	const formatDate = (date: string | null | undefined) => {
		if (!date) return "Not set";
		return new Date(date).toLocaleDateString();
	};

	const customer = extractObject<Customer>(serviceOrder?.customer);
	const assignedTo = extractObject<ServiceUser>(serviceOrder?.assignedTo);

	return (
		<div className="container mx-auto p-6 space-y-6">
			{/* Header */}
			<div className="flex justify-between items-start">
				<div>
					<h1 className="text-2xl font-bold text-default-900">
						Service Order #{serviceOrder.id}
					</h1>
					<div className="flex items-center gap-4 mt-2">
						<Chip
							color={
								statusColors[serviceOrder.status as keyof typeof statusColors]
							}
							variant="flat"
						>
							{serviceOrder.status?.toUpperCase()}
						</Chip>
						<Chip
							color={
								priorityColors[
									serviceOrder.priority as keyof typeof priorityColors
								]
							}
							variant="flat"
						>
							{serviceOrder.priority?.toUpperCase()}
						</Chip>
					</div>
				</div>

				<div className="flex gap-2">
					<Button
						color="primary"
						startContent={<Edit size={16} />}
						onPress={() => setShowEditModal(true)}
					>
						Edit
					</Button>
					<Button
						color="danger"
						variant="light"
						startContent={<Trash2 size={16} />}
						onPress={handleDelete}
						isLoading={isDeleting}
					>
						Delete
					</Button>
				</div>
			</div>

			{/* Service Information */}
			<Card>
				<CardHeader>
					<h3 className="text-lg font-semibold">Service Information</h3>
				</CardHeader>
				<CardBody className="space-y-4">
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
						<div>
							<p className="text-sm text-default-500">Service Type</p>
							<p className="font-medium">{serviceOrder.serviceType}</p>
						</div>
						<div>
							<p className="text-sm text-default-500">Device Info</p>
							<p className="font-medium">{serviceOrder.deviceInfo || "N/A"}</p>
						</div>
						<div>
							<p className="text-sm text-default-500">Received Date</p>
							<p className="font-medium">
								{formatDate(serviceOrder.receivedDate)}
							</p>
						</div>
						<div>
							<p className="text-sm text-default-500">Expected Completion</p>
							<p className="font-medium">
								{formatDate(serviceOrder.expectedCompletionDate)}
							</p>
						</div>
						<div>
							<p className="text-sm text-default-500">Approval Status</p>
							<p className="font-medium">
								{serviceOrder.approvalStatus || "Pending"}
							</p>
						</div>
					</div>
				</CardBody>
			</Card>

			{/* Customer Information */}
			<Card>
				<CardHeader>
					<h3 className="text-lg font-semibold flex items-center gap-2">
						<User size={20} />
						Customer Information
					</h3>
				</CardHeader>
				<CardBody>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div>
							<p className="text-sm text-default-500">Name</p>
							<p className="font-medium">{customer?.name}</p>
						</div>
						<div>
							<p className="text-sm text-default-500">Email</p>
							<p className="font-medium">{customer?.email || "Not provided"}</p>
						</div>
						{customer?.phone && (
							<div>
								<p className="text-sm text-default-500 flex items-center gap-1">
									<Phone size={14} />
									Phone
								</p>
								<p className="font-medium">{customer?.phone}</p>
							</div>
						)}
					</div>
				</CardBody>
			</Card>

			{/* Assigned Technician */}
			{serviceOrder.assignedTo && (
				<Card>
					<CardHeader>
						<h3 className="text-lg font-semibold flex items-center gap-2">
							<User size={20} />
							Assigned Technician
						</h3>
					</CardHeader>
					<CardBody>
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div>
								<p className="text-sm text-default-500">Name</p>
								<p className="font-medium">{assignedTo?.name}</p>
							</div>
							<div>
								<p className="text-sm text-default-500">Email</p>
								<p className="font-medium">
									{assignedTo?.email || "Not provided"}
								</p>
							</div>
							<div>
								<p className="text-sm text-default-500">Skill Level</p>
								<p className="font-medium">
									{assignedTo?.skillLevel || "Not specified"}
								</p>
							</div>
							{assignedTo?.phone && (
								<div>
									<p className="text-sm text-default-500 flex items-center gap-1">
										<Phone size={14} />
										Phone
									</p>
									<p className="font-medium">{assignedTo?.phone}</p>
								</div>
							)}
						</div>
					</CardBody>
				</Card>
			)}

			{/* Cost Breakdown */}
			<Card>
				<CardHeader>
					<h3 className="text-lg font-semibold">Cost Information</h3>
				</CardHeader>
				<CardBody className="space-y-4">
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
						<div>
							<p className="text-sm text-default-500">Estimated Cost</p>
							<p className="font-medium text-lg">
								{formatCurrency(serviceOrder.estimatedCost)}
							</p>
						</div>
						<div>
							<p className="text-sm text-default-500">Approved Amount</p>
							<p className="font-medium text-lg">
								{formatCurrency(serviceOrder.approvedAmount)}
							</p>
						</div>
						<div>
							<p className="text-sm text-default-500">Actual Amount</p>
							<p className="font-medium text-lg">
								{formatCurrency(serviceOrder.actualAmount)}
							</p>
						</div>
					</div>
				</CardBody>
			</Card>

			{/* Description and Notes */}
			{(serviceOrder.problemDescription ||
				serviceOrder.deviceInfo ||
				serviceOrder.notes ||
				serviceOrder.internalNotes) && (
				<Card>
					<CardHeader>
						<h3 className="text-lg font-semibold">Details & Notes</h3>
					</CardHeader>
					<CardBody className="space-y-4">
						{serviceOrder.deviceInfo && (
							<div>
								<h4 className="font-medium text-default-700 mb-2">
									Device Information
								</h4>
								<p className="text-default-600">{serviceOrder.deviceInfo}</p>
							</div>
						)}
						{serviceOrder.problemDescription && (
							<div>
								<h4 className="font-medium text-default-700 mb-2">
									Problem Description
								</h4>
								<p className="text-default-600">
									{serviceOrder.problemDescription}
								</p>
							</div>
						)}
						{serviceOrder.notes && (
							<div>
								<h4 className="font-medium text-default-700 mb-2">
									Service Notes
								</h4>
								<p className="text-default-600">{serviceOrder.notes}</p>
							</div>
						)}
						{serviceOrder.internalNotes && (
							<div>
								<h4 className="font-medium text-default-700 mb-2">
									Internal Notes
								</h4>
								<p className="text-default-600">{serviceOrder.internalNotes}</p>
							</div>
						)}
					</CardBody>
				</Card>
			)}

			{/* Timeline */}
			<Card>
				<CardHeader>
					<h3 className="text-lg font-semibold">Service Timeline</h3>
				</CardHeader>
				<CardBody className="space-y-4">
					{serviceOrder.receivedDate && (
						<div className="flex justify-between items-center">
							<span className="text-default-700 font-medium">
								Order Received:
							</span>
							<span className="text-default-600">
								{formatDate(serviceOrder.receivedDate)}
							</span>
						</div>
					)}
					{serviceOrder.actualCompletionDate && (
						<div className="flex justify-between items-center">
							<span className="text-default-700 font-medium">Completed:</span>
							<span className="text-default-600">
								{formatDate(serviceOrder.actualCompletionDate)}
							</span>
						</div>
					)}
					{serviceOrder.warrantyExpiry && (
						<div className="flex justify-between items-center">
							<span className="text-default-700 font-medium">
								Warranty Expires:
							</span>
							<span className="text-default-600">
								{formatDate(serviceOrder.warrantyExpiry)}
							</span>
						</div>
					)}
				</CardBody>
			</Card>

			{/* Edit Modal */}
			{showEditModal && (
				<EditServiceModal
					isOpen={showEditModal}
					onClose={() => setShowEditModal(false)}
					serviceOrder={serviceOrder}
					customers={[]}
					serviceUsers={[]}
				/>
			)}
		</div>
	);
}
