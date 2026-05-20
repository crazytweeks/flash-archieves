import type { ClientField, DefaultCellComponentProps } from "payload";

type Status = "todo" | "in-progress" | "blocked" | "done" | string;

const colorMap: Record<string, string> = {
	todo: "#6b7280",
	"in-progress": "#2563eb",
	blocked: "#ea580c",
	done: "#16a34a",
};

const TaskStatusCell = (
	props: DefaultCellComponentProps<ClientField, Status>,
) => {
	const status = props.cellData as Status;
	const color = colorMap[status] ?? "#111827";
	const text = (
		status ? status.charAt(0).toUpperCase() + status.slice(1) : "Unknown"
	).replace(/-/g, " ");
	return (
		<div style={{ display: "flex", alignItems: "center", gap: 8, color }}>
			<span
				style={{
					backgroundColor: color,
					borderRadius: "50%",
					width: 10,
					height: 10,
				}}
			/>
			<span>{text}</span>
		</div>
	);
};

export { TaskStatusCell };
