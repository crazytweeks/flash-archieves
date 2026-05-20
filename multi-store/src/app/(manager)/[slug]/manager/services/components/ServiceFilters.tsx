"use client";

import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { DatePicker } from "@heroui/date-picker";
import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import { parseDate } from "@internationalized/date";
import { useRouter, useSearchParams } from "next/navigation";
import type { ServiceWorkflow } from "@/payload-types";

interface ServiceFiltersProps {
	workflows?: ServiceWorkflow[];
}

// Status options from ServiceOrders collection config
const statusOptions = [
	{ value: "received", label: "Received" },
	{ value: "assigned", label: "Assigned" },
	{ value: "in-progress", label: "In Progress" },
	{ value: "awaiting-estimate", label: "Awaiting Estimate" },
	{ value: "awaiting-approval", label: "Awaiting Approval" },
	{ value: "approved", label: "Approved" },
	{ value: "rejected", label: "Rejected" },
	{ value: "in-repair", label: "In Repair" },
	{ value: "quality-check", label: "Quality Check" },
	{ value: "completed", label: "Completed" },
	{ value: "ready-for-pickup", label: "Ready for Pickup" },
	{ value: "delivered", label: "Delivered" },
	{ value: "returned", label: "Returned" },
	{ value: "on-hold", label: "On Hold" },
	{ value: "cancelled", label: "Cancelled" },
];

// Priority options from ServiceOrders collection config
const priorityOptions = [
	{ value: "low", label: "Low" },
	{ value: "normal", label: "Normal" },
	{ value: "high", label: "High" },
	{ value: "urgent", label: "Urgent" },
];

// Service type options from ServiceOrders collection config
const serviceTypeOptions = [
	{ value: "electronics", label: "Electronics Repair" },
	{ value: "mobile", label: "Mobile/Phone Repair" },
	{ value: "computer", label: "Computer/Laptop Repair" },
	{ value: "appliance", label: "Appliance Repair" },
	{ value: "automotive", label: "Automotive Service" },
	{ value: "jewelry", label: "Jewelry Repair" },
	{ value: "watch", label: "Watch Repair" },
	{ value: "shoe", label: "Shoe Repair" },
	{ value: "clothing", label: "Tailoring/Clothing" },
	{ value: "furniture", label: "Furniture Repair" },
	{ value: "maintenance", label: "General Maintenance" },
	{ value: "custom", label: "Custom Service" },
];

export default function ServiceFilters({
	workflows = [],
}: ServiceFiltersProps) {
	const router = useRouter();
	const searchParams = useSearchParams();

	const updateFilters = (key: string, value: string) => {
		const params = new URLSearchParams(searchParams.toString());
		if (value) {
			params.set(key, value);
		} else {
			params.delete(key);
		}
		// Reset to first page when filters change
		params.delete("page");
		router.push(`?${params.toString()}`);
	};

	const clearFilters = () => {
		router.push(window.location.pathname);
	};

	return (
		<Card>
			<CardBody className="space-y-4">
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
					<Input
						label="Search Orders"
						placeholder="Search by order ID, customer name..."
						value={searchParams.get("search") || ""}
						onChange={(e) => updateFilters("search", e.target.value)}
						isClearable={true}
					/>

					<Select
						label="Status"
						placeholder="All Statuses"
						selectedKeys={
							searchParams.get("status")
								? [searchParams.get("status") as string]
								: []
						}
						onSelectionChange={(keys) => {
							const value = Array.from(keys)[0] as string;
							updateFilters("status", value);
						}}
					>
						{statusOptions.map((option) => (
							<SelectItem key={option.value}>{option.label}</SelectItem>
						))}
					</Select>

					<Select
						label="Priority"
						placeholder="All Priorities"
						selectedKeys={
							searchParams.get("priority")
								? [searchParams.get("priority") as string]
								: []
						}
						onSelectionChange={(keys) => {
							const value = Array.from(keys)[0] as string;
							updateFilters("priority", value);
						}}
					>
						{priorityOptions.map((option) => (
							<SelectItem key={option.value}>{option.label}</SelectItem>
						))}
					</Select>

					<Select
						label="Service Type"
						placeholder="All Types"
						selectedKeys={
							searchParams.get("serviceType")
								? [searchParams.get("serviceType") as string]
								: []
						}
						onSelectionChange={(keys) => {
							const value = Array.from(keys)[0] as string;
							updateFilters("serviceType", value);
						}}
					>
						{serviceTypeOptions.map((option) => (
							<SelectItem key={option.value}>{option.label}</SelectItem>
						))}
					</Select>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
					<Select
						label="Workflow"
						placeholder="All Workflows"
						selectedKeys={
							searchParams.get("workflow")
								? [searchParams.get("workflow") as string]
								: []
						}
						onSelectionChange={(keys) => {
							const value = Array.from(keys)[0] as string;
							updateFilters("workflow", value);
						}}
					>
						{workflows.map((workflow) => (
							<SelectItem key={workflow.id}>{workflow.name}</SelectItem>
						))}
					</Select>

					<DatePicker
						label="Date From"
						value={
							searchParams.get("dateFrom")
								? parseDate(searchParams.get("dateFrom") as string)
								: null
						}
						onChange={(date) =>
							updateFilters(
								"dateFrom",
								date
									? `${date.year}-${String(date.month).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`
									: "",
							)
						}
					/>

					<DatePicker
						label="Date To"
						value={
							searchParams.get("dateTo")
								? parseDate(searchParams.get("dateTo") as string)
								: null
						}
						onChange={(date) =>
							updateFilters(
								"dateTo",
								date
									? `${date.year}-${String(date.month).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`
									: "",
							)
						}
					/>
				</div>

				<div className="flex justify-between items-center">
					<Button variant="flat" onPress={clearFilters} size="sm">
						Clear Filters
					</Button>
					<div className="text-small text-default-500">
						{searchParams.toString() ? "Filters active" : "No filters applied"}
					</div>
				</div>
			</CardBody>
		</Card>
	);
}
