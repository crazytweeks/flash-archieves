"use client";

import { cn } from "@/utils/ui";
import { Avatar } from "@heroui/avatar";
import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Code } from "@heroui/code";
import { Divider } from "@heroui/divider";
import { Spinner } from "@heroui/spinner";
import { Bot, ChevronDown, ChevronUp, Copy, User } from "lucide-react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";
import { ToolResultDisplay } from "./ToolResultDisplay";

export interface ChatMessageProps {
	id: string;
	content: string;
	role: "user" | "assistant" | "system";
	timestamp: Date;
	isLoading?: boolean;
	isStreaming?: boolean;
	statusMessage?: string;
	toolCalls?: ToolCall[];
	className?: string;
}

export interface ToolCall {
	id: string;
	name: string;
	arguments: Record<string, unknown>;
	result?: unknown;
	status: "pending" | "success" | "error";
	error?: string;
}

export function ChatMessage({
	content,
	role,
	timestamp,
	isLoading = false,
	isStreaming = false,
	statusMessage,
	toolCalls = [],
	className,
}: ChatMessageProps) {
	const [isCopied, setIsCopied] = useState(false);

	const handleCopy = async () => {
		try {
			// Build complete message text including tool results
			let fullText = content;

			// Add tool calling results if present
			if (toolCalls && toolCalls.length > 0) {
				fullText += "\n\n--- Tool Calls ---\n";

				for (const tool of toolCalls) {
					fullText += `\n${tool.name}(${JSON.stringify(tool.arguments, null, 2)})\n`;

					if (tool.status === "success" && tool.result) {
						fullText += `Result: ${JSON.stringify(tool.result, null, 2)}\n`;
					} else if (tool.status === "error") {
						fullText += `Error: ${tool.error || "Unknown error"}\n`;
					} else {
						fullText += "Status: Pending\n";
					}
				}
			}

			await navigator.clipboard.writeText(fullText);
			setIsCopied(true);
			setTimeout(() => setIsCopied(false), 2000);
		} catch (error) {
			console.error("Failed to copy message:", error);
		}
	};

	const getMessageColor = () => {
		switch (role) {
			case "user":
				return "primary";
			case "assistant":
				return "secondary";
			case "system":
				return "warning";
			default:
				return "default";
		}
	};

	const getAvatar = () => {
		switch (role) {
			case "user":
				return <User className="w-4 h-4" />;
			case "assistant":
				return <Bot className="w-4 h-4" />;
			case "system":
				return <Code className="w-4 h-4" />;
			default:
				return null;
		}
	};

	const formatTime = (date: Date) => {
		return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
	};

	return (
		<Card
			className={cn(
				"max-w-[calc(100%-2rem)] transition-all duration-200 hover:shadow-md",
				role === "user"
					? "ml-8 self-end bg-primary-50 dark:bg-primary-900/20"
					: "mr-8 self-start bg-default-100 dark:bg-default-50/10",
				className,
			)}
		>
			<CardBody className="p-4">
				{/* Header */}
				<div className="flex items-center justify-between mb-3">
					<div className="flex items-center gap-2">
						<Avatar
							icon={getAvatar()}
							color={getMessageColor()}
							size="sm"
							className="shrink-0"
						/>
						<Chip
							color={getMessageColor()}
							variant="flat"
							size="sm"
							className="capitalize"
						>
							{role}
						</Chip>
						<span className="text-xs text-default-500">
							{formatTime(timestamp)}
						</span>
					</div>
					<Button
						isIconOnly
						size="sm"
						variant="light"
						onPress={handleCopy}
						className="shrink-0"
					>
						<Copy className={cn("w-3 h-3", isCopied && "text-success")} />
					</Button>
				</div>

				{/* Content */}
				<div className="space-y-3">
					{/* Show status message during streaming */}
					{isStreaming && statusMessage && (
						<div className="flex items-center gap-2 text-primary mb-2">
							<Spinner size="sm" color="primary" />
							<span className="text-sm font-medium">{statusMessage}</span>
						</div>
					)}
					
					{isLoading ? (
						<div className="flex items-center gap-2 text-default-500">
							<Spinner size="sm" />
							<span className="text-sm">Thinking...</span>
						</div>
					) : (
						<div className="prose prose-sm max-w-none dark:prose-invert prose-pre:bg-default-100 dark:prose-pre:bg-default-50/10 prose-code:text-primary prose-headings:text-foreground prose-p:text-foreground prose-li:text-foreground prose-strong:text-foreground">
							<ReactMarkdown
								remarkPlugins={[remarkGfm]}
								rehypePlugins={[rehypeRaw]}
								components={{
									// Custom component for code blocks
									code: ({
										inline,
										className,
										children,
										...props
									}: {
										inline?: boolean;
										className?: string;
										children?: React.ReactNode;
									}) => {
										const match = /language-(\w+)/.exec(className || "");
										return inline ? (
											<code
												className="px-1.5 py-0.5 rounded bg-default-200 dark:bg-default-100 text-sm font-mono"
												{...props}
											>
												{children}
											</code>
										) : (
											<pre className="p-4 rounded-lg bg-default-100 dark:bg-default-50/10 overflow-x-auto">
												<code className={match ? `language-${match[1]}` : ""}>
													{children}
												</code>
											</pre>
										);
									},
									// Ensure links open in new tab
									a: ({
										href,
										children,
										...props
									}: {
										href?: string;
										children?: React.ReactNode;
									}) => (
										<a
											href={href}
											target="_blank"
											rel="noopener noreferrer"
											className="text-primary hover:underline"
											{...props}
										>
											{children}
										</a>
									),
								}}
							>
								{content}
							</ReactMarkdown>
						</div>
					)}

					{/* Tool Calls */}
					{toolCalls.length > 0 && (
						<div className="space-y-2">
							<Divider />
							<div className="text-xs font-medium text-default-600">
								Tool Calls ({toolCalls.length})
							</div>
							{toolCalls.map((toolCall) => (
								<ToolCallCard key={toolCall.id} toolCall={toolCall} />
							))}
						</div>
					)}
				</div>
			</CardBody>
		</Card>
	);
}

function ToolCallCard({ toolCall }: { toolCall: ToolCall }) {
	const [isExpanded, setIsExpanded] = useState(false);
	const [showRawData, setShowRawData] = useState(false);

	const getStatusColor = () => {
		switch (toolCall.status) {
			case "pending":
				return "warning";
			case "success":
				return "success";
			case "error":
				return "danger";
			default:
				return "default";
		}
	};

	const getStatusIcon = () => {
		switch (toolCall.status) {
			case "pending":
				return <Spinner size="sm" />;
			case "success":
				return "✓";
			case "error":
				return "✗";
			default:
				return null;
		}
	};

	return (
		<Card className="bg-default-50 dark:bg-default-100/50">
			<CardBody className="p-3 space-y-3">
				{/* Tool Header */}
				<Button
					variant="light"
					className="justify-between w-full h-auto p-0"
					onPress={() => setIsExpanded(!isExpanded)}
				>
					<div className="flex items-center gap-2">
						<Chip
							color={getStatusColor()}
							variant="flat"
							size="sm"
							startContent={getStatusIcon()}
						>
							{toolCall.name}
						</Chip>
						<span className="text-xs text-default-500">{toolCall.status}</span>
					</div>
					<span className="text-xs">{isExpanded ? "▲" : "▼"}</span>
				</Button>

				{/* Enhanced Result Display */}
				{isExpanded && (
					<div className="space-y-3">
						{/* Show Arguments Prominently */}
						<div className="space-y-2">
							<div className="text-xs font-semibold text-default-700 flex items-center gap-2">
								<Code className="w-3 h-3" />
								Tool Arguments
							</div>
							<Card className="bg-default-100 dark:bg-default-200/20 shadow-none">
								<CardBody className="p-2">
									<Code className="text-xs w-full">
										{JSON.stringify(toolCall.arguments, null, 2)}
									</Code>
								</CardBody>
							</Card>
						</div>

						{/* Formatted Result */}
						{toolCall.result !== undefined && toolCall.result !== null && (
							<>
								<Divider />
								<ToolResultDisplay
									toolName={toolCall.name}
									result={toolCall.result}
									status={toolCall.status}
									error={toolCall.error}
								/>
							</>
						)}

						{/* Raw Data Toggle */}
						{toolCall.result !== undefined && toolCall.result !== null && (
							<div className="space-y-2">
								<Button
									size="sm"
									variant="flat"
									onPress={() => setShowRawData(!showRawData)}
									className="w-full justify-between"
								>
									<span className="text-xs">
										{showRawData ? "Hide" : "Show"} Raw Result Data
									</span>
									{showRawData ? (
										<ChevronUp className="w-3 h-3" />
									) : (
										<ChevronDown className="w-3 h-3" />
									)}
								</Button>

								{showRawData && (
									<div className="space-y-2">
										<div>
											<div className="text-xs font-medium text-default-600 mb-1">
												Raw Result
											</div>
											<Code className="text-xs">
												{typeof toolCall.result === "string"
													? toolCall.result
													: JSON.stringify(toolCall.result, null, 2)}
											</Code>
										</div>
									</div>
								)}
							</div>
						)}

						{/* Error Display (if no result) */}
						{toolCall.error && !toolCall.result && (
							<div>
								<div className="text-xs font-medium text-danger mb-1">
									Error
								</div>
								<Code color="danger" className="text-xs">
									{toolCall.error}
								</Code>
							</div>
						)}
					</div>
				)}
			</CardBody>
		</Card>
	);
}
