"use client";

import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import { addToast } from "@heroui/toast";
import { Mail, Save, Settings as SettingsIcon } from "lucide-react";
import { useState } from "react";

interface GeneralSettingsProps {
	initialSettings?: {
		businessName?: string;
		businessAddress?: string;
		contactEmail?: string;
		phoneNumber?: string;
		timeZone?: string;
	};
}

export default function GeneralSettingsCard({
	initialSettings,
}: GeneralSettingsProps) {
	const [isLoading, setIsLoading] = useState(false);
	const [settings, setSettings] = useState({
		businessName: initialSettings?.businessName || "Service Manager Pro",
		businessAddress:
			initialSettings?.businessAddress || "123 Business St, City, State 12345",
		contactEmail: initialSettings?.contactEmail || "contact@servicemanager.com",
		phoneNumber: initialSettings?.phoneNumber || "+1 (555) 123-4567",
		timeZone: initialSettings?.timeZone || "utc-5",
	});

	const handleChange = (field: string, value: string) => {
		setSettings((prev) => ({ ...prev, [field]: value }));
	};

	const handleSave = async () => {
		setIsLoading(true);
		try {
			const response = await fetch("/api/settings/general", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(settings),
			});

			if (!response.ok) throw new Error("Failed to save settings");

			addToast({
				title: "Success",
				description: "General settings saved successfully",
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
						<SettingsIcon className="h-5 w-5" />
						<h2 className="text-xl font-semibold">General Settings</h2>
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
					<Input
						value={settings.businessName}
						onChange={(e) => handleChange("businessName", e.target.value)}
						placeholder="Enter business name"
						label="Business Name"
						isRequired
					/>

					<Input
						value={settings.businessAddress}
						onChange={(e) => handleChange("businessAddress", e.target.value)}
						placeholder="Enter business address"
						variant="bordered"
						label="Business Address"
					/>

					<Input
						type="email"
						value={settings.contactEmail}
						onChange={(e) => handleChange("contactEmail", e.target.value)}
						placeholder="Enter contact email"
						startContent={<Mail className="h-4 w-4" />}
						label="Contact Email"
						isRequired
					/>

					<Input
						value={settings.phoneNumber}
						onChange={(e) => handleChange("phoneNumber", e.target.value)}
						placeholder="Enter phone number"
						label="Phone Number"
					/>

					<Select
						selectedKeys={[settings.timeZone]}
						onSelectionChange={(keys) =>
							handleChange("timeZone", Array.from(keys)[0] as string)
						}
						placeholder="Select time zone"
						label="Time Zone"
					>
						<SelectItem key="utc-8">Pacific Time (UTC-8)</SelectItem>
						<SelectItem key="utc-7">Mountain Time (UTC-7)</SelectItem>
						<SelectItem key="utc-6">Central Time (UTC-6)</SelectItem>
						<SelectItem key="utc-5">Eastern Time (UTC-5)</SelectItem>
					</Select>
				</div>
			</CardBody>
		</Card>
	);
}
