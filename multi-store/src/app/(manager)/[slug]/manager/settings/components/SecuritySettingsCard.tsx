"use client";

import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Input } from "@heroui/input";
import { Switch } from "@heroui/switch";
import { addToast } from "@heroui/toast";
import { Save, Shield } from "lucide-react";
import { useState } from "react";

interface SecuritySettingsProps {
	initialSettings?: {
		twoFactorAuth?: boolean;
		passwordRequirements?: boolean;
		maxLoginAttempts?: number;
		lockoutDuration?: number;
		auditLogging?: boolean;
	};
}

export default function SecuritySettingsCard({
	initialSettings,
}: SecuritySettingsProps) {
	const [isLoading, setIsLoading] = useState(false);
	const [settings, setSettings] = useState({
		twoFactorAuth: initialSettings?.twoFactorAuth ?? true,
		passwordRequirements: initialSettings?.passwordRequirements ?? true,
		maxLoginAttempts: initialSettings?.maxLoginAttempts || 5,
		lockoutDuration: initialSettings?.lockoutDuration || 30,
		auditLogging: initialSettings?.auditLogging ?? true,
	});

	const handleChange = (field: string, value: string | boolean | number) => {
		setSettings((prev) => ({ ...prev, [field]: value }));
	};

	const handleSave = async () => {
		setIsLoading(true);
		try {
			const response = await fetch("/api/settings/security", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(settings),
			});

			if (!response.ok) throw new Error("Failed to save settings");

			addToast({
				title: "Success",
				description: "Security settings saved successfully",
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
						<Shield className="h-5 w-5" />
						<h2 className="text-xl font-semibold">Security</h2>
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
							<p className="font-medium text-foreground">
								Two-Factor Authentication
							</p>
							<p className="text-sm text-default-500">
								Require 2FA for all admin users
							</p>
						</div>
						<Switch
							isSelected={settings.twoFactorAuth}
							onValueChange={(checked) =>
								handleChange("twoFactorAuth", checked)
							}
						/>
					</div>

					<div className="flex items-center justify-between">
						<div>
							<p className="font-medium text-foreground">
								Password Requirements
							</p>
							<p className="text-sm text-default-500">
								Enforce strong password policy
							</p>
						</div>
						<Switch
							isSelected={settings.passwordRequirements}
							onValueChange={(checked) =>
								handleChange("passwordRequirements", checked)
							}
						/>
					</div>

					<Input
						type="number"
						value={settings.maxLoginAttempts.toString()}
						onChange={(e) =>
							handleChange(
								"maxLoginAttempts",
								Number.parseInt(e.target.value) || 5,
							)
						}
						placeholder="Maximum login attempts"
						label="Max Login Attempts"
						min={1}
						max={10}
					/>

					<Input
						type="number"
						value={settings.lockoutDuration.toString()}
						onChange={(e) =>
							handleChange(
								"lockoutDuration",
								Number.parseInt(e.target.value) || 30,
							)
						}
						placeholder="Account lockout duration"
						label="Lockout Duration (minutes)"
						min={1}
						max={1440}
					/>

					<div className="flex items-center justify-between">
						<div>
							<p className="font-medium text-foreground">Audit Logging</p>
							<p className="text-sm text-default-500">
								Log all user actions for security audits
							</p>
						</div>
						<Switch
							isSelected={settings.auditLogging}
							onValueChange={(checked) => handleChange("auditLogging", checked)}
						/>
					</div>
				</div>
			</CardBody>
		</Card>
	);
}
