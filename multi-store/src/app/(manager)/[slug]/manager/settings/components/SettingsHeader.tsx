"use client";

import { Button } from "@heroui/button";
import { RotateCcw } from "lucide-react";

export default function SettingsHeader() {
	return (
		<div className="flex items-center justify-between mb-8">
			<div>
				<h1 className="text-3xl font-bold text-foreground">Settings</h1>
				<p className="text-default-500 mt-1">
					Configure system preferences and settings
				</p>
			</div>
			<Button
				variant="light"
				startContent={<RotateCcw className="h-4 w-4" />}
				onClick={() => window.location.reload()}
			>
				Reset All
			</Button>
		</div>
	);
}
