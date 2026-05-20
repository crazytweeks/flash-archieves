"use client";

import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Switch } from "@heroui/switch";
import { addToast } from "@heroui/toast";
import { Bell, Save } from "lucide-react";
import { useState } from "react";

interface NotificationSettingsProps {
	initialSettings?: {
		newServiceOrders?: boolean;
		orderStatusUpdates?: boolean;
		lowStockAlerts?: boolean;
		customerMessages?: boolean;
		dailyReports?: boolean;
		systemMaintenance?: boolean;
	};
}

export default function NotificationSettingsCard({
	initialSettings,
}: NotificationSettingsProps) {
	const [isLoading, setIsLoading] = useState(false);
	const [settings, setSettings] = useState({
		newServiceOrders: initialSettings?.newServiceOrders ?? true,
		orderStatusUpdates: initialSettings?.orderStatusUpdates ?? true,
		lowStockAlerts: initialSettings?.lowStockAlerts ?? true,
		customerMessages: initialSettings?.customerMessages ?? false,
		dailyReports: initialSettings?.dailyReports ?? false,
		systemMaintenance: initialSettings?.systemMaintenance ?? true,
	});

	const handleChange = (field: string, value: boolean) => {
		setSettings((prev) => ({ ...prev, [field]: value }));
	};

	const handleSave = async () => {
		setIsLoading(true);
		try {
			const response = await fetch("/api/settings/notifications", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(settings),
			});

			if (!response.ok) throw new Error("Failed to save settings");

			addToast({
				title: "Success",
				description: "Notification settings saved successfully",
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
						<Bell className="h-5 w-5" />
						<h2 className="text-xl font-semibold">Notifications</h2>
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
					<div className="flex items-center justify-between">
						<div>
							<p className="font-medium text-foreground">New Service Orders</p>
							<p className="text-sm text-default-500">
								Get notified when new orders are created
							</p>
						</div>
						<Switch
							isSelected={settings.newServiceOrders}
							onValueChange={(checked) =>
								handleChange("newServiceOrders", checked)
							}
						/>
					</div>

					<div className="flex items-center justify-between">
						<div>
							<p className="font-medium text-foreground">
								Order Status Updates
							</p>
							<p className="text-sm text-default-500">
								Notifications for order status changes
							</p>
						</div>
						<Switch
							isSelected={settings.orderStatusUpdates}
							onValueChange={(checked) =>
								handleChange("orderStatusUpdates", checked)
							}
						/>
					</div>

					<div className="flex items-center justify-between">
						<div>
							<p className="font-medium text-foreground">Low Stock Alerts</p>
							<p className="text-sm text-default-500">
								Alerts when inventory is running low
							</p>
						</div>
						<Switch
							isSelected={settings.lowStockAlerts}
							onValueChange={(checked) =>
								handleChange("lowStockAlerts", checked)
							}
						/>
					</div>

					<div className="flex items-center justify-between">
						<div>
							<p className="font-medium text-foreground">Customer Messages</p>
							<p className="text-sm text-default-500">
								Notifications for customer communications
							</p>
						</div>
						<Switch
							isSelected={settings.customerMessages}
							onValueChange={(checked) =>
								handleChange("customerMessages", checked)
							}
						/>
					</div>

					<div className="flex items-center justify-between">
						<div>
							<p className="font-medium text-foreground">Daily Reports</p>
							<p className="text-sm text-default-500">
								Daily summary email reports
							</p>
						</div>
						<Switch
							isSelected={settings.dailyReports}
							onValueChange={(checked) => handleChange("dailyReports", checked)}
						/>
					</div>

					<div className="flex items-center justify-between">
						<div>
							<p className="font-medium text-foreground">System Maintenance</p>
							<p className="text-sm text-default-500">
								Notifications about system updates
							</p>
						</div>
						<Switch
							isSelected={settings.systemMaintenance}
							onValueChange={(checked) =>
								handleChange("systemMaintenance", checked)
							}
						/>
					</div>
				</div>
			</CardBody>
		</Card>
	);
}
