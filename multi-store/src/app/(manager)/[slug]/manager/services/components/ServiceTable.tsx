"use client";

import { Avatar } from "@heroui/avatar";
import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { Chip } from "@heroui/chip";
import {
	Dropdown,
	DropdownItem,
	DropdownMenu,
	DropdownTrigger,
} from "@heroui/dropdown";
import {
	Table,
	TableBody,
	TableCell,
	TableColumn,
	TableHeader,
	TableRow,
} from "@heroui/table";
import { Edit, Eye, MoreHorizontal, User } from "lucide-react";
import Link from "next/link";
import type { PaginatedDocs } from "payload";
import { useState } from "react";
import type { ServiceUser } from "@/payload-types";

interface ServiceOrder {
	id: string;
	serviceNumber: string;
	customer:
		| {
				id: string;
				name: string;
				email: string;
				phone?: string;
		  }
		| string;
	deviceInfo?: string;
	serviceType: string;
	status: string;
	priority: string;
	assignedTo?:
		| {
				id: string;
				name: string;
				email: string;
		  }
		| string;
	createdAt: string;
	estimatedCost?: number;
	actualAmount?: number;
	problemDescription?: string;
}

interface ServiceTableProps {
	serviceOrders?: PaginatedDocs<ServiceOrder>;
	serviceUsers?: ServiceUser[];
}

const statusColors = {
	received: "default",
	assigned: "primary",
	"in-progress": "warning",
	"awaiting-estimate": "secondary",
	"awaiting-approval": "warning",
	approved: "success",
	rejected: "danger",
	"in-repair": "warning",
	"quality-check": "secondary",
	completed: "success",
	"ready-for-pickup": "success",
	delivered: "success",
	returned: "secondary",
	"on-hold": "default",
	cancelled: "danger",
} as const;

const priorityColors = {
	low: "default",
	normal: "primary",
	high: "warning",
	urgent: "danger",
} as const;

const serviceTypeColors = {
	repair: "primary",
	diagnosis: "secondary",
	buyback: "success",
	warranty: "warning",
	maintenance: "default",
	"data-recovery": "danger",
	upgrade: "secondary",
	other: "default",
} as const;

export default function ServiceTable({ serviceOrders }: ServiceTableProps) {
	const [selectedKeys, setSelectedKeys] = useState(new Set<string>());

	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleDateString("en-US", {
			month: "short",
			day: "numeric",
			year: "numeric",
		});
	};

	const formatCurrency = (amount?: number) => {
		if (!amount) return "—";
		return new Intl.NumberFormat("en-US", {
			style: "currency",
			currency: "USD",
		}).format(amount);
	};

	const getCustomerName = (customer: ServiceOrder["customer"]) => {
		if (typeof customer === "string") return customer;
		return customer?.name || "Unknown Customer";
	};

	const getAssignedToName = (assignedTo: ServiceOrder["assignedTo"]) => {
		if (!assignedTo) return null;
		if (typeof assignedTo === "string") return assignedTo;
		return assignedTo?.name || "Unknown User";
	};

	const formatStatus = (status: string) => {
		return status
			.split("-")
			.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
			.join(" ");
	};

	const formatServiceType = (type: string) => {
		return type
			.split("-")
			.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
			.join(" ");
	};

	if (!serviceOrders || serviceOrders.docs.length === 0) {
		return (
			<Card>
				<CardBody className="text-center py-12">
					<div className="text-default-500 mb-2">No service orders found</div>
					<div className="text-sm text-default-400">
						Try adjusting your search or filter criteria
					</div>
				</CardBody>
			</Card>
		);
	}

	return (
		<Card>
			<CardBody className="p-0">
				<Table
					aria-label="Service orders table"
					selectionMode="multiple"
					selectedKeys={selectedKeys}
					onSelectionChange={(keys) => {
						if (keys === "all") {
							setSelectedKeys(
								new Set(serviceOrders.docs.map((order) => order.id)),
							);
						} else {
							setSelectedKeys(new Set(Array.from(keys).map(String)));
						}
					}}
					classNames={{
						wrapper: "min-h-[400px]",
					}}
				>
					<TableHeader>
						<TableColumn key="serviceNumber">Service #</TableColumn>
						<TableColumn key="customer">Customer</TableColumn>
						<TableColumn key="device">Device</TableColumn>
						<TableColumn key="serviceType">Service Type</TableColumn>
						<TableColumn key="status">Status</TableColumn>
						<TableColumn key="priority">Priority</TableColumn>
						<TableColumn key="assignedTo">Assigned To</TableColumn>
						<TableColumn key="cost">Cost</TableColumn>
						<TableColumn key="date">Created</TableColumn>
						<TableColumn key="actions" align="end">
							Actions
						</TableColumn>
					</TableHeader>
					<TableBody>
						{serviceOrders.docs.map((order) => (
							<TableRow key={order.id}>
								<TableCell>
									<div className="flex flex-col">
										<span className="text-sm font-mono font-semibold">
											{order.serviceNumber}
										</span>
									</div>
								</TableCell>
								<TableCell>
									<div className="flex flex-col">
										<span className="text-sm font-semibold">
											{getCustomerName(order.customer)}
										</span>
									</div>
								</TableCell>
								<TableCell>
									<div className="flex flex-col max-w-48">
										<span className="text-sm truncate">
											{order.deviceInfo || "—"}
										</span>
										{order.problemDescription && (
											<span className="text-xs text-default-400 truncate">
												{order.problemDescription}
											</span>
										)}
									</div>
								</TableCell>
								<TableCell>
									<Chip
										color={
											serviceTypeColors[
												order.serviceType as keyof typeof serviceTypeColors
											] || "default"
										}
										size="sm"
										variant="flat"
									>
										{formatServiceType(order.serviceType)}
									</Chip>
								</TableCell>
								<TableCell>
									<Chip
										color={
											statusColors[order.status as keyof typeof statusColors] ||
											"default"
										}
										size="sm"
										variant="flat"
									>
										{formatStatus(order.status)}
									</Chip>
								</TableCell>
								<TableCell>
									<Chip
										color={
											priorityColors[
												order.priority as keyof typeof priorityColors
											] || "default"
										}
										size="sm"
										variant="flat"
									>
										{order.priority.charAt(0).toUpperCase() +
											order.priority.slice(1)}
									</Chip>
								</TableCell>
								<TableCell>
									{getAssignedToName(order.assignedTo) ? (
										<div className="flex items-center gap-2">
											<Avatar
												name={getAssignedToName(order.assignedTo)?.charAt(0)}
												size="sm"
												classNames={{
													base: "bg-gradient-to-br from-primary-100 to-primary-200",
													name: "text-primary-600 font-semibold text-xs",
												}}
											/>
											<span className="text-sm">
												{getAssignedToName(order.assignedTo)}
											</span>
										</div>
									) : (
										<div className="flex items-center gap-2 text-default-400">
											<User className="h-4 w-4" />
											<span className="text-sm">Unassigned</span>
										</div>
									)}
								</TableCell>
								<TableCell>
									<div className="flex flex-col">
										{order.actualAmount ? (
											<span className="text-sm font-semibold text-success">
												{formatCurrency(order.actualAmount)}
											</span>
										) : (
											<span className="text-sm text-default-500">
												{formatCurrency(order.estimatedCost)}
											</span>
										)}
									</div>
								</TableCell>
								<TableCell>
									<span className="text-sm text-default-500">
										{formatDate(order.createdAt)}
									</span>
								</TableCell>
								<TableCell>
									<div className="flex items-center gap-1">
										<Button
											as={Link}
											href={`/manager/services/${order.id}`}
											isIconOnly
											size="sm"
											variant="light"
											aria-label="View service details"
										>
											<Eye className="h-4 w-4" />
										</Button>
										<Button
											as={Link}
											href={`/manager/services/${order.id}/edit`}
											isIconOnly
											size="sm"
											variant="light"
											aria-label="Edit service order"
										>
											<Edit className="h-4 w-4" />
										</Button>
										<Dropdown>
											<DropdownTrigger>
												<Button
													isIconOnly
													size="sm"
													variant="light"
													aria-label="More actions"
												>
													<MoreHorizontal className="h-4 w-4" />
												</Button>
											</DropdownTrigger>
											<DropdownMenu aria-label="Service order actions">
												<DropdownItem key="assign">
													Assign Technician
												</DropdownItem>
												<DropdownItem key="status">Update Status</DropdownItem>
												<DropdownItem key="priority">
													Change Priority
												</DropdownItem>
												<DropdownItem key="invoice">
													Generate Invoice
												</DropdownItem>
												<DropdownItem key="duplicate">
													Duplicate Order
												</DropdownItem>
												<DropdownItem key="delete" className="text-danger">
													Delete Order
												</DropdownItem>
											</DropdownMenu>
										</Dropdown>
									</div>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>

				{/* Pagination */}
				<div className="flex items-center justify-between px-6 py-4 border-t border-divider">
					<span className="text-sm text-default-400">
						Showing {serviceOrders.docs.length} of {serviceOrders.totalDocs}{" "}
						service orders
					</span>
					<div className="flex items-center gap-2">
						<Button
							size="sm"
							variant="flat"
							disabled={serviceOrders.page === 1}
						>
							Previous
						</Button>
						<span className="text-sm text-default-500">
							Page {serviceOrders.page} of {serviceOrders.totalPages}
						</span>
						<Button
							size="sm"
							variant="flat"
							disabled={serviceOrders.page === serviceOrders.totalPages}
						>
							Next
						</Button>
					</div>
				</div>

				{/* Bulk Actions */}
				{selectedKeys.size > 0 && (
					<div className="flex items-center justify-between px-6 py-3 bg-primary-50 border-t border-divider">
						<span className="text-sm font-medium text-primary-700">
							{selectedKeys.size} service order
							{selectedKeys.size > 1 ? "s" : ""} selected
						</span>
						<div className="flex items-center gap-2">
							<Button size="sm" color="primary" variant="flat">
								Assign Technician
							</Button>
							<Button size="sm" color="warning" variant="flat">
								Change Status
							</Button>
							<Button size="sm" color="secondary" variant="flat">
								Generate Report
							</Button>
						</div>
					</div>
				)}
			</CardBody>
		</Card>
	);
}
