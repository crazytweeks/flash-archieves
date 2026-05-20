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
import { useDisclosure } from "@heroui/modal";
import {
	Table,
	TableBody,
	TableCell,
	TableColumn,
	TableHeader,
	TableRow,
} from "@heroui/table";
import { addToast } from "@heroui/toast";
import { Mail, MoreHorizontal, Phone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import EditUserModal from "@/components/modals/EditUserModal";
import type { Customer, ServiceUser, Vendor } from "@/payload-types";

interface UsersTableProps {
	users: (Customer | Vendor | ServiceUser)[];
}

const roleColors = {
	customer: "primary",
	vendor: "secondary",
	"service-user": "success",
	technician: "warning",
	admin: "danger",
	unknown: "default",
} as const;

const statusColors = {
	active: "success",
	inactive: "default",
	suspended: "danger",
} as const;

export default function UsersTable({ users }: UsersTableProps) {
	const router = useRouter();
	const [selectedKeys, setSelectedKeys] = useState(new Set<string>());
	const { isOpen, onOpen, onClose } = useDisclosure();
	const [selectedUser, setSelectedUser] = useState<
		Customer | ServiceUser | Vendor | null
	>(null);
	const [userType, setUserType] = useState<
		"customer" | "vendor" | "service-user"
	>("customer");

	const handleEditUser = (user: Customer | Vendor | ServiceUser) => {
		setSelectedUser(user);

		// Determine user type based on properties
		if ("customerType" in user) {
			setUserType("customer");
		} else if ("code" in user) {
			setUserType("vendor");
		} else {
			setUserType("service-user");
		}

		onOpen();
	};

	const handleDeleteUser = async (user: Customer | Vendor | ServiceUser) => {
		if (!confirm(`Are you sure you want to delete ${user.name}?`)) {
			return;
		}

		try {
			let endpoint = "";
			if ("customerType" in user) {
				endpoint = `/api/customers/${user.id}`;
			} else if ("code" in user) {
				endpoint = `/api/vendors/${user.id}`;
			} else {
				endpoint = `/api/service-users/${user.id}`;
			}

			const response = await fetch(endpoint, {
				method: "DELETE",
			});

			if (!response.ok) {
				throw new Error("Failed to delete user");
			}

			addToast({
				title: "User Deleted",
				description: `${user.name} has been deleted successfully.`,
				color: "success",
			});

			router.refresh();
		} catch (error) {
			console.error("Error deleting user:", error);
			addToast({
				title: "Error",
				description: "Failed to delete user. Please try again.",
				color: "danger",
			});
		}
	};

	// Helper functions to extract data from different user types
	const getUserRole = (user: Customer | Vendor | ServiceUser): string => {
		// Check if user has customerType property (Customer)
		if ("customerType" in user) {
			return "customer";
		}
		// Check if user has code property (Vendor)
		if ("code" in user) {
			return "vendor";
		}
		// Check if user has employeeId property (ServiceUser)
		if ("employeeId" in user) {
			return "service-user";
		}
		return "unknown";
	};

	const getUserStatus = (user: Customer | Vendor | ServiceUser): string => {
		// For vendors, check isActive
		if ("isActive" in user && user.isActive !== undefined) {
			return user.isActive ? "active" : "inactive";
		}
		// For customers and service users, default to active since we don't have status field
		return "active";
	};

	const getUserPhone = (user: Customer | Vendor | ServiceUser): string => {
		return user.phone || "N/A";
	};

	const getUserEmail = (user: Customer | Vendor | ServiceUser): string => {
		// For Customer and ServiceUser, email is required
		if ("customerType" in user || "employeeId" in user) {
			return user.email;
		}
		// For Vendor, email is optional
		return user.email || "N/A";
	};

	const getInitials = (name: string) => {
		return name
			.split(" ")
			.map((n) => n[0])
			.join("")
			.toUpperCase();
	};

	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleDateString("en-US", {
			month: "short",
			day: "numeric",
			year: "numeric",
		});
	};

	const formatRole = (role: string) => {
		return role.replace("-", " ").replace(/\b\w/g, (l) => l.toUpperCase());
	};

	if (users.length === 0) {
		return (
			<Card>
				<CardBody className="text-center py-12">
					<div className="text-default-500 mb-2">No users found</div>
					<div className="text-sm text-default-400">
						Try adjusting your search or filter criteria
					</div>
				</CardBody>
			</Card>
		);
	}

	return (
		<>
			<Card>
				<CardBody className="p-0">
					<Table
						aria-label="Users table"
						selectionMode="multiple"
						selectedKeys={selectedKeys}
						onSelectionChange={(keys) => {
							if (keys === "all") {
								setSelectedKeys(new Set(users.map((user) => user.id)));
							} else {
								setSelectedKeys(new Set(Array.from(keys).map(String)));
							}
						}}
						classNames={{
							wrapper: "min-h-[400px]",
						}}
					>
						<TableHeader>
							<TableColumn key="user">User</TableColumn>
							<TableColumn key="role">Role</TableColumn>
							<TableColumn key="status">Status</TableColumn>
							<TableColumn key="contact">Contact</TableColumn>
							<TableColumn key="activity">Last Updated</TableColumn>
							<TableColumn key="workload">Workload/Info</TableColumn>
							<TableColumn key="joinDate">Created</TableColumn>
							<TableColumn key="actions" align="end">
								Actions
							</TableColumn>
						</TableHeader>
						<TableBody>
							{users.map((user) => {
								const role = getUserRole(user);
								const status = getUserStatus(user);
								const phone = getUserPhone(user);
								const email = getUserEmail(user);

								return (
									<TableRow key={user.id}>
										<TableCell>
											<div className="flex items-center gap-3">
												<Avatar
													name={getInitials(user.name)}
													size="sm"
													classNames={{
														base: "bg-gradient-to-br from-primary-100 to-primary-200",
														name: "text-primary-600 font-semibold text-xs",
													}}
												/>
												<div className="flex flex-col">
													<p className="text-sm font-semibold">{user.name}</p>
													<p className="text-xs text-default-400">{email}</p>
												</div>
											</div>
										</TableCell>
										<TableCell>
											<Chip
												color={
													roleColors[role as keyof typeof roleColors] ||
													"default"
												}
												size="sm"
												variant="flat"
											>
												{formatRole(role)}
											</Chip>
										</TableCell>
										<TableCell>
											<Chip
												color={
													statusColors[status as keyof typeof statusColors] ||
													"default"
												}
												size="sm"
												variant="flat"
											>
												{status.charAt(0).toUpperCase() + status.slice(1)}
											</Chip>
										</TableCell>
										<TableCell>
											<div className="space-y-1">
												<div className="flex items-center gap-1 text-xs text-default-500">
													<Mail className="h-3 w-3" />
													<span className="truncate max-w-32">{email}</span>
												</div>
												<div className="flex items-center gap-1 text-xs text-default-500">
													<Phone className="h-3 w-3" />
													<span>{phone}</span>
												</div>
											</div>
										</TableCell>
										<TableCell>
											<span className="text-sm">
												{formatDate(user.updatedAt || user.createdAt)}
											</span>
										</TableCell>
										<TableCell>
											<div className="flex flex-col">
												<span className="text-sm font-medium">
													{role === "service-user" && "currentWorkload" in user
														? `${(user as ServiceUser).currentWorkload || 0} orders`
														: "N/A"}
												</span>
												{role === "customer" && (
													<span className="text-xs text-default-400">
														Customer since {formatDate(user.createdAt)}
													</span>
												)}
											</div>
										</TableCell>
										<TableCell>
											<span className="text-sm text-default-500">
												{formatDate(user.createdAt)}
											</span>
										</TableCell>
										<TableCell>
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
												<DropdownMenu
													aria-label="User actions"
													onAction={(key) => {
														switch (key) {
															case "edit":
																handleEditUser(user);
																break;
															case "delete":
																handleDeleteUser(user);
																break;
															case "view":
																// TODO: Implement view details
																break;
															case "orders":
																// TODO: Implement view orders
																break;
															case "status":
																// TODO: Implement status toggle
																break;
														}
													}}
												>
													<DropdownItem key="view">View Details</DropdownItem>
													<DropdownItem key="edit">Edit User</DropdownItem>
													{role === "customer" ? (
														<DropdownItem key="orders">
															View Orders
														</DropdownItem>
													) : null}
													<DropdownItem
														key="status"
														className={
															status === "active"
																? "text-warning"
																: "text-success"
														}
													>
														{status === "active" ? "Deactivate" : "Activate"}{" "}
														User
													</DropdownItem>
													<DropdownItem key="delete" className="text-danger">
														Delete User
													</DropdownItem>
												</DropdownMenu>
											</Dropdown>
										</TableCell>
									</TableRow>
								);
							})}
						</TableBody>
					</Table>

					{/* Pagination */}
					<div className="flex items-center justify-between px-6 py-4 border-t border-divider">
						<span className="text-sm text-default-400">
							Showing {users.length} users
						</span>
						<div className="flex items-center gap-2">
							<Button size="sm" variant="flat" disabled>
								Previous
							</Button>
							<Button size="sm" variant="flat" disabled>
								Next
							</Button>
						</div>
					</div>

					{/* Bulk Actions */}
					{selectedKeys.size > 0 && (
						<div className="flex items-center justify-between px-6 py-3 bg-primary-50 border-t border-divider">
							<span className="text-sm font-medium text-primary-700">
								{selectedKeys.size} user{selectedKeys.size > 1 ? "s" : ""}{" "}
								selected
							</span>
							<div className="flex items-center gap-2">
								<Button size="sm" color="primary" variant="flat">
									Send Notification
								</Button>
								<Button size="sm" color="warning" variant="flat">
									Change Status
								</Button>
								<Button size="sm" color="danger" variant="flat">
									Delete Selected
								</Button>
							</div>
						</div>
					)}
				</CardBody>
			</Card>

			{/* Edit User Modal */}
			{selectedUser && (
				<EditUserModal
					isOpen={isOpen}
					onClose={onClose}
					user={selectedUser}
					userType={userType}
				/>
			)}
		</>
	);
}
