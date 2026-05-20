"use client";

import { Alert } from "@heroui/alert";
import { Button } from "@heroui/button";
import { Card, CardBody, CardFooter, CardHeader } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Divider } from "@heroui/divider";
import { Spinner } from "@heroui/spinner";
import { AlertCircle, CheckCircle, Clock, Download, Mail } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

interface ServiceOrderDetails {
	serviceOrder: {
		id: string;
		serviceNumber: string;
		status: string;
		serviceType: string;
		priority: string;
		receivedDate: string;
		expectedCompletionDate?: string;
		actualCompletionDate?: string;
		deviceInfo?: string;
		problemDescription?: string;
		notes?: string;
		estimatedCost?: number;
		approvedAmount?: number;
		actualAmount?: number;
		approvalStatus: boolean;
		isWarranty: boolean;
		warrantyExpiry?: string;
		customer: {
			name: string;
			email: string;
			phone: string;
		};
	};
	documents: Array<{
		id: string;
		documentType: string;
		title: string;
		status: string;
		generateDate: string;
		downloadUrl: string;
	}>;
	notifications: Array<{
		id: string;
		type: string;
		status: string;
		sentAt?: string;
		subject: string;
	}>;
	statusHistory: Array<{
		status: string;
		date: string;
		description: string;
	}>;
}

interface CustomerPortalProps {
	serviceNumber: string;
}

export function CustomerPortal({ serviceNumber }: CustomerPortalProps) {
	const [serviceOrder, setServiceOrder] = useState<ServiceOrderDetails | null>(
		null,
	);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [actionLoading, setActionLoading] = useState<string | null>(null);

	const fetchServiceOrder = useCallback(async () => {
		try {
			setLoading(true);
			const response = await fetch(
				`/api/customer/service-orders/${serviceNumber}`,
			);

			if (!response.ok) {
				throw new Error("Service order not found");
			}

			const data = await response.json();
			setServiceOrder(data);
		} catch (err) {
			setError(err instanceof Error ? err.message : "An error occurred");
		} finally {
			setLoading(false);
		}
	}, [serviceNumber]);

	useEffect(() => {
		fetchServiceOrder();
	}, [fetchServiceOrder]);

	const handleApproval = async (approve: boolean) => {
		if (!serviceOrder) return;

		try {
			setActionLoading(approve ? "approve" : "reject");

			const response = await fetch(
				`/api/customer/service-orders/${serviceNumber}`,
				{
					method: "PATCH",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						action: approve ? "approve_estimate" : "reject_estimate",
					}),
				},
			);

			if (!response.ok) {
				throw new Error("Failed to update approval status");
			}

			// Refresh data
			await fetchServiceOrder();
		} catch (err) {
			setError(err instanceof Error ? err.message : "An error occurred");
		} finally {
			setActionLoading(null);
		}
	};

	const getStatusIcon = (status: string) => {
		switch (status) {
			case "completed":
			case "delivered":
				return <CheckCircle className="h-4 w-4 text-green-500" />;
			case "on-hold":
			case "cancelled":
				return <AlertCircle className="h-4 w-4 text-red-500" />;
			default:
				return <Clock className="h-4 w-4 text-yellow-500" />;
		}
	};

	const getStatusVariant = (status: string) => {
		switch (status) {
			case "completed":
			case "delivered":
				return "success";
			case "on-hold":
			case "cancelled":
				return "danger";
			case "awaiting-approval":
				return "warning";
			default:
				return "primary";
		}
	};

	const getPriorityVariant = (priority: string) => {
		switch (priority) {
			case "urgent":
				return "danger";
			case "high":
				return "warning";
			default:
				return "default";
		}
	};

	if (loading) {
		return (
			<div className="container mx-auto p-6">
				<div className="text-center flex flex-col items-center gap-4">
					<Spinner size="lg" />
					<p>Loading service order details...</p>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="container mx-auto p-6">
				<Alert
					color="danger"
					variant="flat"
					title="Error"
					description={error}
					startContent={<AlertCircle className="h-4 w-4" />}
				/>
			</div>
		);
	}

	if (!serviceOrder) {
		return (
			<div className="container mx-auto p-6">
				<Alert
					color="warning"
					variant="flat"
					title="Not Found"
					description="Service order not found"
					startContent={<AlertCircle className="h-4 w-4" />}
				/>
			</div>
		);
	}

	return (
		<div className="container mx-auto p-6 space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold">Service Order Details</h1>
					<p className="text-foreground-500">
						Service Number: {serviceOrder.serviceOrder.serviceNumber}
					</p>
				</div>
				<div className="flex items-center gap-2">
					{getStatusIcon(serviceOrder.serviceOrder.status)}
					<Chip
						color={getStatusVariant(serviceOrder.serviceOrder.status)}
						variant="flat"
					>
						{serviceOrder.serviceOrder.status.replace("-", " ").toUpperCase()}
					</Chip>
				</div>
			</div>

			{/* Service Details */}
			<Card>
				<CardHeader>
					<h3 className="text-lg font-semibold">Service Information</h3>
				</CardHeader>
				<CardBody className="space-y-4">
					<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
						<div>
							<p className="text-sm font-medium text-foreground-500">
								Service Type
							</p>
							<p className="text-sm">{serviceOrder.serviceOrder.serviceType}</p>
						</div>
						<div>
							<p className="text-sm font-medium text-foreground-500">
								Priority
							</p>
							<Chip
								color={getPriorityVariant(serviceOrder.serviceOrder.priority)}
								variant="flat"
							>
								{serviceOrder.serviceOrder.priority.toUpperCase()}
							</Chip>
						</div>
						<div>
							<p className="text-sm font-medium text-foreground-500">
								Received Date
							</p>
							<p className="text-sm">
								{new Date(
									serviceOrder.serviceOrder.receivedDate,
								).toLocaleDateString()}
							</p>
						</div>
						<div>
							<p className="text-sm font-medium text-foreground-500">
								Expected Completion
							</p>
							<p className="text-sm">
								{serviceOrder.serviceOrder.expectedCompletionDate
									? new Date(
											serviceOrder.serviceOrder.expectedCompletionDate,
										).toLocaleDateString()
									: "TBD"}
							</p>
						</div>
					</div>

					{serviceOrder.serviceOrder.deviceInfo && (
						<div>
							<p className="text-sm font-medium text-foreground-500">
								Device Information
							</p>
							<p className="text-sm">{serviceOrder.serviceOrder.deviceInfo}</p>
						</div>
					)}

					{serviceOrder.serviceOrder.problemDescription && (
						<div>
							<p className="text-sm font-medium text-foreground-500">
								Problem Description
							</p>
							<p className="text-sm">
								{serviceOrder.serviceOrder.problemDescription}
							</p>
						</div>
					)}

					{serviceOrder.serviceOrder.notes && (
						<div>
							<p className="text-sm font-medium text-foreground-500">
								Service Notes
							</p>
							<p className="text-sm">{serviceOrder.serviceOrder.notes}</p>
						</div>
					)}
				</CardBody>
			</Card>

			{/* Cost Information */}
			<Card>
				<CardHeader>
					<h3 className="text-lg font-semibold">Cost Information</h3>
				</CardHeader>
				<CardBody className="space-y-4">
					<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
						{serviceOrder.serviceOrder.estimatedCost && (
							<div>
								<p className="text-sm font-medium text-foreground-500">
									Estimated Cost
								</p>
								<p className="text-lg font-semibold">
									${serviceOrder.serviceOrder.estimatedCost}
								</p>
							</div>
						)}
						{serviceOrder.serviceOrder.approvedAmount && (
							<div>
								<p className="text-sm font-medium text-foreground-500">
									Approved Amount
								</p>
								<p className="text-lg font-semibold text-green-600">
									${serviceOrder.serviceOrder.approvedAmount}
								</p>
							</div>
						)}
						{serviceOrder.serviceOrder.actualAmount && (
							<div>
								<p className="text-sm font-medium text-foreground-500">
									Final Amount
								</p>
								<p className="text-lg font-semibold">
									${serviceOrder.serviceOrder.actualAmount}
								</p>
							</div>
						)}
					</div>

					{/* Approval Actions */}
					{serviceOrder.serviceOrder.status === "awaiting-approval" &&
						!serviceOrder.serviceOrder.approvalStatus && (
							<div className="space-y-4">
								<Divider />
								<div>
									<h4 className="font-medium mb-2">
										Customer Approval Required
									</h4>
									<p className="text-sm text-foreground-500 mb-4">
										Please review the estimate and approve or reject the
										service.
									</p>
									<div className="flex gap-2">
										<Button
											onPress={() => handleApproval(true)}
											disabled={actionLoading === "approve"}
											className="bg-green-600 hover:bg-green-700"
										>
											{actionLoading === "approve"
												? "Approving..."
												: "Approve Estimate"}
										</Button>
										<Button
											variant="bordered"
											onPress={() => handleApproval(false)}
											disabled={actionLoading === "reject"}
										>
											{actionLoading === "reject"
												? "Rejecting..."
												: "Reject Estimate"}
										</Button>
									</div>
								</div>
							</div>
						)}
				</CardBody>
			</Card>

			{/* Documents */}
			{serviceOrder.documents.length > 0 && (
				<Card>
					<CardHeader>
						<h3 className="text-lg font-semibold">Documents</h3>
						<p className="text-sm text-foreground-500">
							Available documents for this service order
						</p>
					</CardHeader>
					<CardBody>
						<div className="space-y-3">
							{serviceOrder.documents.map((document) => (
								<div
									key={document.id}
									className="flex items-center justify-between p-3 border rounded-lg"
								>
									<div className="flex-1">
										<p className="font-medium">{document.title}</p>
										<p className="text-sm text-foreground-500">
											Generated:{" "}
											{new Date(document.generateDate).toLocaleDateString()}
										</p>
									</div>
									<div className="flex items-center gap-2">
										<Chip
											variant={
												document.status === "completed" ? "flat" : "faded"
											}
										>
											{document.status}
										</Chip>
										{document.status === "completed" && (
											<Button size="sm" variant="bordered">
												<a href={document.downloadUrl} download>
													<Download className="h-4 w-4 mr-1" />
													Download
												</a>
											</Button>
										)}
									</div>
								</div>
							))}
						</div>
					</CardBody>
				</Card>
			)}

			{/* Status History */}
			<Card>
				<CardHeader>
					<h3 className="text-lg font-semibold">Status History</h3>
					<p className="text-sm text-foreground-500">
						Track the progress of your service order
					</p>
				</CardHeader>
				<CardBody>
					<div className="space-y-4">
						{serviceOrder.statusHistory.map((history) => (
							<div
								key={`${history.status}-${history.date}`}
								className="flex items-start gap-3"
							>
								<div className="mt-1">{getStatusIcon(history.status)}</div>
								<div className="flex-1">
									<p className="font-medium">
										{history.status.replace("-", " ").toUpperCase()}
									</p>
									<p className="text-sm text-foreground-500">
										{history.description}
									</p>
									<p className="text-xs text-foreground-500">
										{new Date(history.date).toLocaleString()}
									</p>
								</div>
							</div>
						))}
					</div>
				</CardBody>
			</Card>

			{/* Notifications */}
			{serviceOrder.notifications.length > 0 && (
				<Card>
					<CardHeader>
						<h3 className="text-lg font-semibold">Communication History</h3>
						<p className="text-sm text-foreground-500">
							Notifications sent for this service order
						</p>
					</CardHeader>
					<CardBody>
						<div className="space-y-3">
							{serviceOrder.notifications.map((notification) => (
								<div
									key={notification.id}
									className="flex items-center gap-3 p-3 border rounded-lg"
								>
									<Mail className="h-4 w-4 text-foreground-500" />
									<div className="flex-1">
										<p className="font-medium">{notification.subject}</p>
										<p className="text-sm text-foreground-500">
											{notification.type.toUpperCase()} • {notification.status}
										</p>
									</div>
									{notification.sentAt && (
										<p className="text-xs text-foreground-500">
											{new Date(notification.sentAt).toLocaleString()}
										</p>
									)}
								</div>
							))}
						</div>
					</CardBody>
				</Card>
			)}
		</div>
	);
}
