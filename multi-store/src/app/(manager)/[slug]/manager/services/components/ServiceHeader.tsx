"use client";

import { Button } from "@heroui/button";
import {
	Dropdown,
	DropdownItem,
	DropdownMenu,
	DropdownTrigger,
} from "@heroui/dropdown";
import { Building, ChevronDown, Download, Plus, UserPlus } from "lucide-react";
import { useState } from "react";
import AddCustomerModal from "@/components/modals/AddCustomerModal";
import AddVendorModal from "@/components/modals/AddVendorModal";
import type { Customer, ServiceUser, ServiceWorkflow } from "@/payload-types";
import AddServiceModal from "./AddServiceModal";

interface ServiceHeaderProps {
	workflows?: ServiceWorkflow[];
	customers?: Customer[];
	serviceUsers?: ServiceUser[];
}

export default function ServiceHeader({
	workflows,
	customers,
	serviceUsers,
}: ServiceHeaderProps) {
	const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
	const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
	const [isVendorModalOpen, setIsVendorModalOpen] = useState(false);

	return (
		<>
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold text-foreground">
						Service Management
					</h1>
					<p className="text-default-500 mt-1">
						Manage service orders, workflows, and customer requests
					</p>
				</div>
				<div className="flex items-center gap-3">
					<Button
						variant="bordered"
						startContent={<Download className="h-4 w-4" />}
					>
						Export
					</Button>

					{/* Add Dropdown */}
					<Dropdown>
						<DropdownTrigger>
							<Button
								color="secondary"
								variant="flat"
								endContent={<ChevronDown className="h-4 w-4" />}
							>
								Add New
							</Button>
						</DropdownTrigger>
						<DropdownMenu aria-label="Add new items">
							<DropdownItem
								key="customer"
								startContent={<UserPlus className="h-4 w-4" />}
								onPress={() => setIsCustomerModalOpen(true)}
							>
								Add Customer
							</DropdownItem>
							<DropdownItem
								key="vendor"
								startContent={<Building className="h-4 w-4" />}
								onPress={() => setIsVendorModalOpen(true)}
							>
								Add Vendor
							</DropdownItem>
						</DropdownMenu>
					</Dropdown>

					<Button
						color="primary"
						startContent={<Plus className="h-4 w-4" />}
						onPress={() => setIsServiceModalOpen(true)}
					>
						New Service Order
					</Button>
				</div>
			</div>

			<AddServiceModal
				isOpen={isServiceModalOpen}
				onClose={() => setIsServiceModalOpen(false)}
				workflows={workflows}
				customers={customers}
				serviceUsers={serviceUsers}
			/>

			<AddCustomerModal
				isOpen={isCustomerModalOpen}
				onClose={() => setIsCustomerModalOpen(false)}
			/>

			<AddVendorModal
				isOpen={isVendorModalOpen}
				onClose={() => setIsVendorModalOpen(false)}
			/>
		</>
	);
}
