"use client";

import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import { Filter, Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function UsersFilters() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const [searchValue, setSearchValue] = useState(
		searchParams.get("search") || "",
	);
	const [selectedRole, setSelectedRole] = useState(
		searchParams.get("role") || "all",
	);
	const [selectedStatus, setSelectedStatus] = useState(
		searchParams.get("status") || "all",
	);

	// Sync state with URL params
	useEffect(() => {
		setSearchValue(searchParams.get("search") || "");
		setSelectedRole(searchParams.get("role") || "all");
		setSelectedStatus(searchParams.get("status") || "all");
	}, [searchParams]);

	const updateParam = (key: string, value: string) => {
		const params = new URLSearchParams(searchParams.toString());

		if (value === "" || value === "all") {
			params.delete(key);
		} else {
			params.set(key, value);
		}

		// Reset to first page when filtering
		params.delete("page");

		router.push(`?${params.toString()}`);
	};

	const handleSearch = (e: React.FormEvent) => {
		e.preventDefault();
		updateParam("search", searchValue.trim());
	};

	const handleClearFilters = () => {
		const params = new URLSearchParams();
		router.push(`?${params.toString()}`);
	};

	const hasActiveFilters =
		searchParams.get("search") ||
		(searchParams.get("role") && searchParams.get("role") !== "all") ||
		(searchParams.get("status") && searchParams.get("status") !== "all");

	return (
		<Card>
			<CardBody className="p-6">
				<div className="flex flex-col sm:flex-row gap-4">
					{/* Search Input */}
					<form onSubmit={handleSearch} className="flex-1">
						<Input
							type="text"
							placeholder="Search users by name or email..."
							value={searchValue}
							onChange={(e) => setSearchValue(e.target.value)}
							startContent={<Search className="h-4 w-4 text-default-400" />}
							isClearable
							onClear={() => {
								setSearchValue("");
								updateParam("search", "");
							}}
							classNames={{
								input: "text-sm",
								inputWrapper: "h-10",
							}}
						/>
					</form>

					{/* Filter Controls */}
					<div className="flex gap-2 flex-wrap">
						<Select
							label="Role"
							placeholder="All Roles"
							selectedKeys={selectedRole ? [selectedRole] : ["all"]}
							onSelectionChange={(keys) => {
								const value = Array.from(keys)[0] as string;
								setSelectedRole(value);
								updateParam("role", value);
							}}
							className="w-44"
							size="sm"
						>
							<SelectItem key="all">All Roles</SelectItem>
							<SelectItem key="customer">Customers</SelectItem>
							<SelectItem key="technician">Technicians</SelectItem>
							<SelectItem key="service-user">Service Users</SelectItem>
							<SelectItem key="admin">Administrators</SelectItem>
						</Select>

						<Select
							label="Status"
							placeholder="All Status"
							selectedKeys={selectedStatus ? [selectedStatus] : ["all"]}
							onSelectionChange={(keys) => {
								const value = Array.from(keys)[0] as string;
								setSelectedStatus(value);
								updateParam("status", value);
							}}
							className="w-44"
							size="sm"
						>
							<SelectItem key="all">All Status</SelectItem>
							<SelectItem key="active">Active</SelectItem>
							<SelectItem key="inactive">Inactive</SelectItem>
							<SelectItem key="suspended">Suspended</SelectItem>
						</Select>

						<Button
							variant="flat"
							startContent={<Filter className="h-4 w-4" />}
							size="sm"
							className="h-10"
						>
							More Filters
						</Button>

						{hasActiveFilters && (
							<Button
								variant="light"
								color="danger"
								size="sm"
								onPress={handleClearFilters}
								className="h-10"
							>
								Clear Filters
							</Button>
						)}
					</div>
				</div>
			</CardBody>
		</Card>
	);
}
