"use client";

import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Select, SelectItem } from "@heroui/select";
import { Switch } from "@heroui/switch";
import { addToast } from "@heroui/toast";
import { Palette, Save } from "lucide-react";
import { useState } from "react";

interface AppearanceSettingsProps {
	initialSettings?: {
		theme?: string;
		colorScheme?: string;
		compactMode?: boolean;
		showAnimations?: boolean;
	};
}

export default function AppearanceSettingsCard({
	initialSettings,
}: AppearanceSettingsProps) {
	const [isLoading, setIsLoading] = useState(false);
	const [settings, setSettings] = useState({
		theme: initialSettings?.theme || "light",
		colorScheme: initialSettings?.colorScheme || "blue",
		compactMode: initialSettings?.compactMode ?? false,
		showAnimations: initialSettings?.showAnimations ?? true,
	});

	const handleChange = (field: string, value: string | boolean) => {
		setSettings((prev) => ({ ...prev, [field]: value }));
	};

	const handleSave = async () => {
		setIsLoading(true);
		try {
			const response = await fetch("/api/settings/appearance", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(settings),
			});

			if (!response.ok) throw new Error("Failed to save settings");

			addToast({
				title: "Success",
				description: "Appearance settings saved successfully",
				color: "success",
			});

			// Apply theme changes immediately
			if (settings.theme === "dark") {
				document.documentElement.classList.add("dark");
			} else {
				document.documentElement.classList.remove("dark");
			}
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
						<Palette className="h-5 w-5" />
						<h2 className="text-xl font-semibold">Appearance</h2>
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
						selectedKeys={[settings.theme]}
						onSelectionChange={(keys) =>
							handleChange("theme", Array.from(keys)[0] as string)
						}
						placeholder="Select theme"
						label="Theme"
					>
						<SelectItem key="light">Light</SelectItem>
						<SelectItem key="dark">Dark</SelectItem>
						<SelectItem key="auto">Auto (System)</SelectItem>
					</Select>

					<Select
						selectedKeys={[settings.colorScheme]}
						onSelectionChange={(keys) =>
							handleChange("colorScheme", Array.from(keys)[0] as string)
						}
						placeholder="Select color scheme"
						label="Color Scheme"
					>
						<SelectItem key="blue">Blue</SelectItem>
						<SelectItem key="green">Green</SelectItem>
						<SelectItem key="purple">Purple</SelectItem>
						<SelectItem key="orange">Orange</SelectItem>
					</Select>

					<div className="flex items-center justify-between">
						<div>
							<p className="font-medium text-foreground">Compact Mode</p>
							<p className="text-sm text-default-500">
								Use smaller spacing for dense layouts
							</p>
						</div>
						<Switch
							isSelected={settings.compactMode}
							onValueChange={(checked) => handleChange("compactMode", checked)}
						/>
					</div>

					<div className="flex items-center justify-between">
						<div>
							<p className="font-medium text-foreground">Show Animations</p>
							<p className="text-sm text-default-500">
								Enable UI animations and transitions
							</p>
						</div>
						<Switch
							isSelected={settings.showAnimations}
							onValueChange={(checked) =>
								handleChange("showAnimations", checked)
							}
						/>
					</div>
				</div>
			</CardBody>
		</Card>
	);
}
