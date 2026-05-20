"use client";

import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import { Switch } from "@heroui/switch";
import { addToast } from "@heroui/toast";
import { Save, User } from "lucide-react";
import { useState } from "react";

interface UserManagementSettingsProps {
	initialSettings?: {
		defaultRole?: string;
		autoAssignOrders?: boolean;
		userRegistration?: boolean;
		sessionTimeout?: number;
	};
}

export default function UserManagementCard({
	initialSettings,
}: UserManagementSettingsProps) {
	const [isLoading, setIsLoading] = useState(false);
	const [settings, setSettings] = useState({
		defaultRole: initialSettings?.defaultRole || "technician",
		autoAssignOrders: initialSettings?.autoAssignOrders ?? true,
		userRegistration: initialSettings?.userRegistration ?? false,
		sessionTimeout: initialSettings?.sessionTimeout || 120,
	});

	const handleChange = (field: string, value: string | boolean | number) => {
		setSettings((prev) => ({ ...prev, [field]: value }));
	};

	const handleSave = async () => {
		setIsLoading(true);
		try {
			const response = await fetch("/api/settings/user-management", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(settings),
			});

			if (!response.ok) throw new Error("Failed to save settings");

			addToast({
				title: "Success",
				description: "User management settings saved successfully",
				color: "success",
			});
		} catch (error) {
			console.error("Error saving settings:", error);
			addToast({
				title: "Error",
				description: "Failed to save settings. Please try again.",
				color: "danger",
			});
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<Card>
			<CardHeader className="pb-3">
				<div className="flex items-center justify-between w-full">
					<div className="flex items-center gap-2">
						<User className="h-5 w-5" />
						<h2 className="text-xl font-semibold">User Management</h2>
					</div>
					<Button
						color="primary"
						size="sm"
						startContent={<Save className="h-4 w-4" />}
						onPress={handleSave}
						isLoading={isLoading}
					>
						{isLoading ? "Saving..." : "Save"}
					</Button>
				</div>
			</CardHeader>
			<CardBody className="pt-0">
				<div className="space-y-6">
					<Select
						selectedKeys={[settings.defaultRole]}
						onSelectionChange={(keys) =>
							handleChange("defaultRole", Array.from(keys)[0] as string)
						}
						placeholder="Select default role"
						label="Default User Role"
					>
						<SelectItem key="admin">Administrator</SelectItem>
						<SelectItem key="manager">Manager</SelectItem>
						<SelectItem key="technician">Technician</SelectItem>
						<SelectItem key="customer-service">Customer Service</SelectItem>
					</Select>

					<div className="flex items-center justify-between">
						<div>
							<p className="font-medium text-foreground">Auto-assign Orders</p>
							<p className="text-sm text-default-500">
								Automatically assign orders to available users
							</p>
						</div>
						<Switch
							isSelected={settings.autoAssignOrders}
							onValueChange={(checked) =>
								handleChange("autoAssignOrders", checked)
							}
						/>
					</div>

					<div className="flex items-center justify-between">
						<div>
							<p className="font-medium text-foreground">User Registration</p>
							<p className="text-sm text-default-500">
								Allow new user registration
							</p>
						</div>
						<Switch
							isSelected={settings.userRegistration}
							onValueChange={(checked) =>
								handleChange("userRegistration", checked)
							}
						/>
					</div>

					<Input
						type="number"
						value={settings.sessionTimeout.toString()}
						onChange={(e) =>
							handleChange(
								"sessionTimeout",
								Number.parseInt(e.target.value) || 120,
							)
						}
						placeholder="Enter timeout in minutes"
						label="Session Timeout (minutes)"
						min={5}
						max={1440}
					/>
				</div>
			</CardBody>
		</Card>
	);
}
