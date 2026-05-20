"use client";

import { Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

interface ColorPickerProps {
	label: string;
	value: string;
	onChange: (value: string) => void;
	className?: string;
}

export function ColorPicker({
	label,
	value,
	onChange,
	className,
}: ColorPickerProps) {
	const [showPicker, setShowPicker] = useState(false);

	// Convert oklch to hex for color input
	const getColorPreview = (oklchValue: string) => {
		// Simple conversion for display - in a real app you'd use a proper color conversion library
		if (oklchValue.includes("oklch(1.0000 0 0)")) return "#ffffff";
		if (oklchValue.includes("oklch(0 0 0)")) return "#000000";
		if (oklchValue.includes("0.6489 0.2370 26.9728")) return "#f97316";
		if (oklchValue.includes("0.6726 0.2904 341.4084")) return "#ec4899";
		if (oklchValue.includes("0.5488 0.2944 299.0954")) return "#8b5cf6";
		return "#6b7280"; // Default gray
	};

	const presetColors = [
		{ name: "White", value: "oklch(1.0000 0 0)", color: "#ffffff" },
		{ name: "Black", value: "oklch(0 0 0)", color: "#000000" },
		{ name: "Orange", value: "oklch(0.6489 0.2370 26.9728)", color: "#f97316" },
		{ name: "Pink", value: "oklch(0.6726 0.2904 341.4084)", color: "#ec4899" },
		{
			name: "Purple",
			value: "oklch(0.5488 0.2944 299.0954)",
			color: "#8b5cf6",
		},
		{ name: "Blue", value: "oklch(0.6273 0.2155 231.0631)", color: "#3b82f6" },
		{ name: "Green", value: "oklch(0.6273 0.2155 142.4953)", color: "#10b981" },
		{ name: "Red", value: "oklch(0.6273 0.2848 29.2339)", color: "#ef4444" },
		{ name: "Gray", value: "oklch(0.5 0 0)", color: "#6b7280" },
	];

	return (
		<div className={`space-y-2 ${className}`}>
			<Label className="text-xs font-medium">{label}</Label>
			<div className="flex items-center space-x-2">
				<div className="relative flex-1">
					<Input
						type="text"
						value={value}
						onChange={(e) => onChange(e.target.value)}
						className="h-8 text-xs font-mono pr-10"
						placeholder="oklch(0.5 0.1 180)"
					/>
					<button
						type="button"
						className="absolute right-2 top-1 w-6 h-6 rounded border border-border cursor-pointer"
						style={{ backgroundColor: getColorPreview(value) }}
						onClick={() => setShowPicker(!showPicker)}
						aria-label="Open color picker"
					/>
				</div>
				<Button
					size="sm"
					variant="ghost"
					onClick={() => navigator.clipboard.writeText(value)}
					className="h-8 w-8 p-0"
				>
					<Copy className="h-3 w-3" />
				</Button>
			</div>

			{showPicker && (
				<div className="grid grid-cols-3 gap-1 p-2 border rounded-md bg-popover">
					{presetColors.map((preset) => (
						<button
							key={preset.name}
							type="button"
							onClick={() => {
								onChange(preset.value);
								setShowPicker(false);
							}}
							className="flex items-center space-x-2 p-1 hover:bg-muted rounded text-xs"
						>
							<div
								className="w-4 h-4 rounded border border-border"
								style={{ backgroundColor: preset.color }}
							/>
							<span className="truncate">{preset.name}</span>
						</button>
					))}
				</div>
			)}
		</div>
	);
}
