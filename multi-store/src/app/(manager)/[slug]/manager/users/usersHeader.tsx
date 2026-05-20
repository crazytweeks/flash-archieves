"use client";

import { Button } from "@heroui/button";
import { UserPlus } from "lucide-react";
import { useState } from "react";
import AddUserModal from "@/components/modals/AddUserModal";

const UsersHeader = () => {
	const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);

	return (
		<>
			<div>
				<div className="flex items-center justify-between">
					<h1 className="text-2xl font-bold text-gray-900">User Management</h1>
					<Button
						color="primary"
						onPress={() => setIsAddUserModalOpen(true)}
						startContent={<UserPlus className="h-4 w-4" />}
					>
						Add User
					</Button>
				</div>
			</div>

			<AddUserModal
				isOpen={isAddUserModalOpen}
				onClose={() => setIsAddUserModalOpen(false)}
			/>
		</>
	);
};

export default UsersHeader;
