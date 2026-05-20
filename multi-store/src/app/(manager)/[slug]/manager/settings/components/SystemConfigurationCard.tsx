"use client";

import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Select, SelectItem } from "@heroui/select";
import { Switch } from "@heroui/switch";
import { addToast } from "@heroui/toast";
import { Database, Globe, Save } from "lucide-react";
import { useState } from "react";

interface SystemConfigurationSettingsProps {
	initialSettings?: {
		currency?: string;
		dateFormat?: string;
		enableApiAccess?: boolean;
		debugMode?: boolean;
		dataBackup?: boolean;
	};
}

export default function SystemConfigurationCard({
	initialSettings,
}: SystemConfigurationSettingsProps) {
	const [isLoading, setIsLoading] = useState(false);
	const [settings, setSettings] = useState({
		currency: initialSettings?.currency || "usd",
		dateFormat: initialSettings?.dateFormat || "mdy",
		enableApiAccess: initialSettings?.enableApiAccess ?? false,
		debugMode: initialSettings?.debugMode ?? false,
		dataBackup: initialSettings?.dataBackup ?? true,
	});

	const handleChange = (field: string, value: string | boolean) => {
		setSettings((prev) => ({ ...prev, [field]: value }));
	};

	const handleSave = async () => {
		setIsLoading(true);
		try {
			const response = await fetch("/api/settings/system-configuration", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(settings),
			});

			if (!response.ok) throw new Error("Failed to save settings");

			addToast({
				title: "Success",
				description: "System configuration settings saved successfully",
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
						<Database className="h-5 w-5" />
						<h2 className="text-xl font-semibold">System Configuration</h2>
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
						selectedKeys={[settings.currency]}
						onSelectionChange={(keys) =>
							handleChange("currency", Array.from(keys)[0] as string)
						}
						placeholder="Select currency"
						startContent={<Globe className="h-4 w-4" />}
						label="Currency"
					>
						<SelectItem key="usd">US Dollar (USD)</SelectItem>
						<SelectItem key="eur">Euro (EUR)</SelectItem>
						<SelectItem key="gbp">British Pound (GBP)</SelectItem>
						<SelectItem key="cad">Canadian Dollar (CAD)</SelectItem>
					</Select>

					<Select
						selectedKeys={[settings.dateFormat]}
						onSelectionChange={(keys) =>
							handleChange("dateFormat", Array.from(keys)[0] as string)
						}
						placeholder="Select date format"
						label="Date Format"
					>
						<SelectItem key="mdy">MM/DD/YYYY</SelectItem>
						<SelectItem key="dmy">DD/MM/YYYY</SelectItem>
						<SelectItem key="ymd">YYYY-MM-DD</SelectItem>
					</Select>

					<div className="flex items-center justify-between">
						<div>
							<p className="font-medium text-foreground">Enable API Access</p>
							<p className="text-sm text-default-500">
								Allow external API access to the system
							</p>
						</div>
						<Switch
							isSelected={settings.enableApiAccess}
							onValueChange={(checked) =>
								handleChange("enableApiAccess", checked)
							}
						/>
					</div>

					<div className="flex items-center justify-between">
						<div>
							<p className="font-medium text-foreground">Debug Mode</p>
							<p className="text-sm text-default-500">
								Enable debug logging (not recommended for production)
							</p>
						</div>
						<Switch
							isSelected={settings.debugMode}
							onValueChange={(checked) => handleChange("debugMode", checked)}
						/>
					</div>

					<div className="flex items-center justify-between">
						<div>
							<p className="font-medium text-foreground">Data Backup</p>
							<p className="text-sm text-default-500">
								Automatically backup data daily
							</p>
						</div>
						<Switch
							isSelected={settings.dataBackup}
							onValueChange={(checked) => handleChange("dataBackup", checked)}
						/>
					</div>
				</div>
			</CardBody>
		</Card>
	);
}
