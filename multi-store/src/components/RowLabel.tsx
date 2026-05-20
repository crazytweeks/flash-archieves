"use client";
import { type RowLabelProps, useRowLabel } from "@payloadcms/ui";

export const RowLabel = (_props: RowLabelProps) => {
	const ctx = useRowLabel<{ link?: { label?: string } }>();

	const label = ctx?.data?.link?.label
		? `Nav item ${ctx.rowNumber !== undefined ? ctx.rowNumber + 1 : ""}: ${ctx.data.link.label}`
		: "Row";

	return <div>{label}</div>;
};

export const ColorsRowLabel = () => {
	const { data } = useRowLabel<{
		color?: string;
		position?: number;
	}>();

	const label = `${data?.color || "Row"}`;

	return (
		<div
			style={{
				display: "flex",
				alignItems: "center",
				gap: "0.5rem",
			}}
		>
			<div
				style={{
					backgroundColor: data?.color,
					color: "#fff",
					borderRadius: "0.5rem",
					padding: "0.2rem",
				}}
			>
				{label}
			</div>
			{data?.position ? `Position - ${data?.position}` : ""}
		</div>
	);
};

export const TitleRowLabel = (_props: RowLabelProps) => {
	const ctx = useRowLabel<{ title?: string }>();

	const label = `${ctx?.data?.title || "Row"} ${String((ctx.rowNumber ?? 0) as number).padStart(2, "0")} `;

	return <div>{label}</div>;
};

type LexicalTextNode = { type?: string; text?: string };
type LexicalParagraphNode = { type?: string; children?: LexicalTextNode[] };
type LexicalRoot = { root?: { children?: LexicalParagraphNode[] } };

export const ProjectCommentRowLabel = (_props: RowLabelProps) => {
	const ctx = useRowLabel<{
		commentText?: LexicalRoot | null;
		commentBy?: { email?: string; name?: string; id?: string | number };
		commentAt?: string;
	}>();

	const index = ctx.rowNumber; // from hook

	if (ctx.data?.commentText) {
		const user =
			ctx.data.commentBy?.email || ctx.data.commentBy?.name || "User";
		const date = ctx.data.commentAt
			? new Date(ctx.data.commentAt).toLocaleDateString()
			: "Recently";

		let snippet = "Comment";
		try {
			// Basic snippet extraction from Lexical JSON (assumes simple structure)
			const firstParagraph = ctx.data.commentText?.root?.children?.[0];
			if (firstParagraph && firstParagraph.type === "paragraph") {
				const firstTextNode = firstParagraph.children?.[0];
				if (
					firstTextNode &&
					firstTextNode.type === "text" &&
					typeof firstTextNode.text === "string"
				) {
					snippet =
						firstTextNode.text.substring(0, 30) +
						(firstTextNode.text.length > 30 ? "..." : "");
				}
			}
		} catch (e) {
			console.error("Error parsing comment snippet for RowLabel", e);
		}

		return (
			<div>{`${index !== undefined ? index + 1 : ""}: ${snippet} (by ${user} on ${date})`}</div>
		);
	}
	return <div>{`New Comment ${index !== undefined ? index + 1 : ""}`}</div>;
};

export const TaskCommentRowLabel = (_props: RowLabelProps) => {
	const ctx = useRowLabel<{
		commentText?: LexicalRoot | null;
		commentBy?: { email?: string; name?: string; id?: string | number };
		commentAt?: string;
	}>();

	const index = ctx.rowNumber;

	if (ctx.data?.commentText) {
		const user =
			ctx.data.commentBy?.email || ctx.data.commentBy?.name || "User";
		const date = ctx.data.commentAt
			? new Date(ctx.data.commentAt).toLocaleDateString()
			: "Recently";

		let snippet = "Comment";
		try {
			const firstParagraph = ctx.data.commentText?.root?.children?.[0];
			if (firstParagraph && firstParagraph.type === "paragraph") {
				const firstTextNode = firstParagraph.children?.[0];
				if (
					firstTextNode &&
					firstTextNode.type === "text" &&
					typeof firstTextNode.text === "string"
				) {
					snippet =
						firstTextNode.text.substring(0, 30) +
						(firstTextNode.text.length > 30 ? "..." : "");
				}
			}
		} catch (e) {
			console.error("Error parsing task comment snippet for RowLabel", e);
		}

		return (
			<div>{`${index !== undefined ? index + 1 : ""}: ${snippet} (by ${user} on ${date})`}</div>
		);
	}
	return (
		<div>{`New Task Comment ${index !== undefined ? index + 1 : ""}`}</div>
	);
};

export const ActivityHistoryRowLabel = (_props: RowLabelProps) => {
	const { data, rowNumber } = useRowLabel<{
		action?: string;
		performedBy?: { email?: string; name?: string; id?: string | number };
		timestamp?: string;
	}>();
	const index = rowNumber;

	if (data?.action) {
		const user = data.performedBy?.email || data.performedBy?.name || "System";
		const date = data.timestamp
			? new Date(data.timestamp).toLocaleString()
			: "Recently";
		const actionDescription = data.action || "Activity";

		return (
			<div>{`${index !== undefined ? index + 1 : ""}: ${actionDescription} (by ${user} on ${date})`}</div>
		);
	}
	return <div>{`New Activity ${index !== undefined ? index + 1 : ""}`}</div>;
};

export const ProjectActivityHistoryRowLabel = (_props: RowLabelProps) => {
	const { data, rowNumber } = useRowLabel<{
		action?: string;
		performedBy?: { email?: string; name?: string; id?: string | number };
		timestamp?: string;
	}>();
	const index = rowNumber;

	if (data?.action) {
		const user = data.performedBy?.email || data.performedBy?.name || "System";
		const date = data.timestamp
			? new Date(data.timestamp).toLocaleString() // Using toLocaleString for date and time
			: "Recently";
		const actionDescription = data.action || "Project Activity";

		return (
			<div>{`${index !== undefined ? index + 1 : ""}: ${actionDescription} (by ${user} on ${date})`}</div>
		);
	}
	return (
		<div>{`New Project Activity ${index !== undefined ? index + 1 : ""}`}</div>
	);
};
