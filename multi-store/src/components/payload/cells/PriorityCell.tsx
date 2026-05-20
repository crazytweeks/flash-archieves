import type { ClientField, DefaultCellComponentProps } from "payload";

type Priority = "low" | "medium" | "high" | "urgent" | string;

const colorMap: Record<string, string> = {
	low: "#10b981",
	medium: "#3b82f6",
	high: "#f59e0b",
	urgent: "#ef4444",
};

const PriorityCell = (
	props: DefaultCellComponentProps<ClientField, Priority>,
) => {
	const value = props.cellData as Priority;
	const color = colorMap[value] ?? "#6b7280";
	const text = value ? value.charAt(0).toUpperCase() + value.slice(1) : "-";
	return (
		<div style={{ display: "flex", alignItems: "center", gap: 8, color }}>
			<span
				style={{
					backgroundColor: color,
					borderRadius: 4,
					width: 10,
					height: 10,
				}}
			/>
			<span>{text}</span>
		</div>
	);
};

export { PriorityCell };
