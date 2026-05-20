import { queryTasks, type TaskStatus } from "./queryTasks";

type Props = {
	projectId?: string;
	status?: TaskStatus | "any";
	limit?: number;
	page?: number;
};

export async function TasksList({
	projectId,
	status = "any",
	limit = 25,
	page = 1,
}: Props) {
	const res = await queryTasks({ projectId, status, limit, page });

	if (!res) return null;

	const shaped = res as unknown as {
		docs?: Array<{
			id: string;
			title?: string;
			status?: TaskStatus;
			priority?: "low" | "medium" | "high" | "urgent";
			project?: string | { name?: string };
		}>;
		page?: number;
		totalPages?: number;
		totalDocs?: number;
		hasPrevPage?: boolean;
		hasNextPage?: boolean;
		limit?: number;
	};

	const tasks = Array.isArray(shaped.docs) ? shaped.docs : [];
	const currentPage = shaped.page && shaped.page > 0 ? shaped.page : 1;
	const totalPages =
		shaped.totalPages && shaped.totalPages > 0 ? shaped.totalPages : 1;
	const totalDocs = shaped.totalDocs ?? tasks.length;

	return (
		<div className="space-y-3">
			{tasks.length === 0 && (
				<div className="text-sm text-muted-foreground">No tasks found.</div>
			)}
			{tasks.map((t) => (
				<div key={t.id} className="border rounded p-3">
					<div className="flex items-center justify-between gap-3">
						<div className="font-medium">{t.title}</div>
						<div className="flex items-center gap-2 text-xs">
							<Badge color={statusColor(t.status)}>
								{formatStatus(t.status)}
							</Badge>
							<Badge color={priorityColor(t.priority)}>
								{formatPriority(t.priority)}
							</Badge>
						</div>
					</div>
					{t.project && (
						<div className="text-xs text-muted-foreground mt-1">
							Project:{" "}
							{typeof t.project === "object" ? t.project.name : t.project}
						</div>
					)}
				</div>
			))}

			{/* Pager */}
			{totalPages > 1 && (
				<div className="flex items-center justify-between pt-2">
					<span className="text-xs text-muted-foreground">
						Page {currentPage} of {totalPages} · {totalDocs} tasks
					</span>
					<div className="flex items-center gap-2 text-sm">
						<a
							href={buildQS({
								projectId,
								status,
								limit,
								page: Math.max(1, currentPage - 1),
							})}
							aria-disabled={currentPage <= 1}
							className={linkCls(currentPage <= 1)}
						>
							Prev
						</a>
						<a
							href={buildQS({
								projectId,
								status,
								limit,
								page: Math.min(totalPages, currentPage + 1),
							})}
							aria-disabled={currentPage >= totalPages}
							className={linkCls(currentPage >= totalPages)}
						>
							Next
						</a>
					</div>
				</div>
			)}
		</div>
	);
}

function formatStatus(s?: string) {
	return (
		(s ?? "").replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()) || "-"
	);
}
function statusColor(s?: string) {
	switch (s) {
		case "todo":
			return "#6b7280";
		case "in-progress":
			return "#2563eb";
		case "blocked":
			return "#ea580c";
		case "done":
			return "#16a34a";
		default:
			return "#6b7280";
	}
}

function formatPriority(p?: string) {
	return (p ?? "").replace(/^./, (c) => c.toUpperCase()) || "-";
}
function priorityColor(p?: string) {
	switch (p) {
		case "low":
			return "#10b981";
		case "medium":
			return "#3b82f6";
		case "high":
			return "#f59e0b";
		case "urgent":
			return "#ef4444";
		default:
			return "#6b7280";
	}
}

function Badge({
	color,
	children,
}: {
	color: string;
	children: React.ReactNode;
}) {
	return (
		<span
			style={{
				display: "inline-flex",
				alignItems: "center",
				gap: 6,
				border: `1px solid ${color}`,
				color,
				borderRadius: 9999,
				padding: "2px 8px",
			}}
		>
			<span
				style={{
					width: 8,
					height: 8,
					borderRadius: 9999,
					backgroundColor: color,
				}}
			/>
			{children}
		</span>
	);
}

function buildQS({
	projectId,
	status,
	limit,
	page,
}: {
	projectId?: string;
	status?: TaskStatus | "any";
	limit?: number;
	page?: number;
}) {
	const qs = new URLSearchParams();
	if (projectId) qs.set("project", projectId);
	if (status && status !== "any") qs.set("status", status);
	if (limit) qs.set("limit", String(limit));
	if (page) qs.set("page", String(page));
	const s = qs.toString();
	return s ? `?${s}` : "?";
}

function linkCls(disabled: boolean) {
	return `px-3 py-1 rounded border ${disabled ? "pointer-events-none opacity-50" : "hover:bg-muted"}`;
}
