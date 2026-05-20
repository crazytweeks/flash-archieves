"use client";

import { useChat } from "@ai-sdk/react";
import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Textarea } from "@heroui/input";
import { Spinner } from "@heroui/spinner";
import { Tooltip } from "@heroui/tooltip";
import { DefaultChatTransport } from "ai";
import { AnimatePresence, motion } from "framer-motion";
import {
	Bot,
	Download,
	Maximize2,
	MessageSquare,
	Minimize2,
	RefreshCw,
	Sparkles,
	Trash2,
	X,
	Zap,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { AIChatOverlayModernBlockProps } from "@/payload-types";
import { cn } from "@/utils/ui";

interface AIChatOverlayModernComponentProps
	extends AIChatOverlayModernBlockProps {
	className?: string;
}

const STORAGE_KEY = "ai-chat-overlay-modern-state";

export function AIChatOverlayModernComponent({
	title = "AI Chat Assistant",
	description,
	position = "bottom-right",
	autoOpen = false,
	className,
}: AIChatOverlayModernComponentProps) {
	// Initialize state from localStorage or autoOpen prop
	const [isOpen, setIsOpen] = useState(() => {
		if (typeof window === "undefined") return autoOpen;
		try {
			const stored = localStorage.getItem(STORAGE_KEY);
			if (stored !== null) {
				return JSON.parse(stored).isOpen;
			}
		} catch (error) {
			console.error("Failed to load chat state:", error);
		}
		return autoOpen;
	});
	const [isMinimized, setIsMinimized] = useState(false);
	const [isMaximized, setIsMaximized] = useState(false);
	const [input, setInput] = useState("");

	// Persist state to localStorage
	useEffect(() => {
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify({ isOpen }));
		} catch (error) {
			console.error("Failed to save chat state:", error);
		}
	}, [isOpen]);

	// Initialize useChat hook with new API endpoint
	const { messages, status, sendMessage, regenerate, stop } = useChat({
		transport: new DefaultChatTransport({
			api: "/api/ai/chat-mcp",
		}),
	});

	const handleSend = useCallback(() => {
		if (!input.trim()) return;
		sendMessage({
			parts: [{ type: "text", text: input }],
		});
		setInput("");
	}, [input, sendMessage]);

	const handleToggle = useCallback(() => {
		if (isOpen && !isMinimized) {
			setIsOpen(false);
		} else if (isOpen && isMinimized) {
			setIsMinimized(false);
		} else {
			setIsOpen(true);
			setIsMinimized(false);
		}
	}, [isOpen, isMinimized]);

	const handleClose = useCallback(() => {
		setIsOpen(false);
		setIsMinimized(false);
		setIsMaximized(false);
	}, []);

	const handleMinimize = useCallback(() => {
		setIsMinimized(true);
	}, []);

	const handleMaximize = useCallback(() => {
		setIsMaximized((prev) => !prev);
	}, []);

	const handleClear = useCallback(() => {
		window.location.reload();
	}, []);

	const handleExport = useCallback(() => {
		const chatData = JSON.stringify(messages, null, 2);
		const blob = new Blob([chatData], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `ai-chat-export-${Date.now()}.json`;
		a.click();
		URL.revokeObjectURL(url);
	}, [messages]);

	const getPositionClasses = () => {
		switch (position) {
			case "bottom-right":
				return "bottom-4 right-4";
			case "bottom-left":
				return "bottom-4 left-4";
			case "top-right":
				return "top-4 right-4";
			case "top-left":
				return "top-4 left-4";
			case "center":
				return "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2";
			default:
				return "bottom-4 right-4";
		}
	};

	return (
		<>
			{/* Chat Button (shows when closed or minimized) */}
			<AnimatePresence>
				{(!isOpen || isMinimized) && (
					<motion.div
						initial={{ opacity: 0, scale: 0.8 }}
						animate={{ opacity: 1, scale: 1 }}
						exit={{ opacity: 0, scale: 0.8 }}
						className={cn("fixed z-50", getPositionClasses(), className)}
					>
						<Button
							size="lg"
							color="primary"
							variant="shadow"
							isIconOnly
							onPress={handleToggle}
							className="h-14 w-14 rounded-full shadow-2xl bg-gradient-to-br from-primary-500 to-secondary-500"
							aria-label="Open AI Chat"
						>
							<Sparkles className="w-6 h-6" />
						</Button>

						{description && !isOpen && (
							<motion.div
								initial={{ opacity: 0, x: -10 }}
								animate={{ opacity: 1, x: 0 }}
								className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-default-100 px-3 py-2 rounded-lg shadow-lg whitespace-nowrap text-sm max-w-xs"
							>
								{description}
							</motion.div>
						)}
					</motion.div>
				)}
			</AnimatePresence>

			{/* Chat Interface */}
			<AnimatePresence>
				{isOpen && !isMinimized && (
					<motion.div
						initial={{ opacity: 0, scale: 0.9, y: 20 }}
						animate={{ opacity: 1, scale: 1, y: 0 }}
						exit={{ opacity: 0, scale: 0.9, y: 20 }}
						className={cn(
							"fixed z-50",
							isMaximized
								? "inset-4"
								: position === "center"
									? "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] h-[90vh] max-w-4xl"
									: `${getPositionClasses()} w-96 h-[600px]`,
						)}
					>
						<Card className="w-full h-full flex flex-col shadow-2xl">
							{/* Header */}
							<CardHeader className="flex flex-row items-center justify-between border-b bg-gradient-to-r from-primary-500 to-secondary-500 text-white">
								<div className="flex items-center gap-3">
									<div className="p-2 bg-white/20 rounded-lg">
										<Bot className="w-5 h-5" />
									</div>
									<div>
										<h3 className="text-lg font-bold">{title}</h3>
										<Chip
											color={status === "streaming" ? "success" : "default"}
											variant="dot"
											size="sm"
											className="bg-white/20"
										>
											{status === "streaming" ? "Streaming" : "Ready"}
										</Chip>
									</div>
								</div>
								<div className="flex items-center gap-1">
									<Tooltip content="Reload last message">
										<Button
											isIconOnly
											size="sm"
											variant="light"
											onPress={() => regenerate()}
											isDisabled={messages.length === 0}
											className="text-white"
										>
											<RefreshCw className="w-4 h-4" />
										</Button>
									</Tooltip>
									<Tooltip content="Export chat">
										<Button
											isIconOnly
											size="sm"
											variant="light"
											onPress={handleExport}
											isDisabled={messages.length === 0}
											className="text-white"
										>
											<Download className="w-4 h-4" />
										</Button>
									</Tooltip>
									<Tooltip content="Clear chat">
										<Button
											isIconOnly
											size="sm"
											variant="light"
											onPress={handleClear}
											isDisabled={messages.length === 0}
											className="text-white"
										>
											<Trash2 className="w-4 h-4" />
										</Button>
									</Tooltip>
									<Tooltip content={isMaximized ? "Restore" : "Maximize"}>
										<Button
											isIconOnly
											size="sm"
											variant="light"
											onPress={handleMaximize}
											className="text-white"
										>
											{isMaximized ? (
												<Minimize2 className="w-4 h-4" />
											) : (
												<Maximize2 className="w-4 h-4" />
											)}
										</Button>
									</Tooltip>
									<Tooltip content="Minimize">
										<Button
											isIconOnly
											size="sm"
											variant="light"
											onPress={handleMinimize}
											className="text-white"
										>
											<Minimize2 className="w-4 h-4" />
										</Button>
									</Tooltip>
									<Tooltip content="Close">
										<Button
											isIconOnly
											size="sm"
											variant="light"
											onPress={handleClose}
											className="text-white"
										>
											<X className="w-4 h-4" />
										</Button>
									</Tooltip>
								</div>
							</CardHeader>

							{/* Messages Area */}
							<CardBody className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
								{messages.length === 0 && (
									<div className="h-full flex flex-col items-center justify-center text-center space-y-3">
										<div className="p-4 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-2xl">
											<Bot className="w-12 h-12 text-primary-600" />
										</div>
										<h3 className="text-lg font-semibold">Start chatting!</h3>
										<p className="text-sm text-default-500 max-w-xs">
											Ask me anything about your products, inventory, or use AI
											tools
										</p>
									</div>
								)}

								{messages.map((message, index) => (
									<div
										key={`message-${message.id ?? index}`}
										className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
									>
										<Card
											className={`max-w-[85%] ${
												message.role === "user"
													? "bg-gradient-to-br from-primary-500 to-primary-600"
													: "bg-white"
											}`}
										>
											<CardHeader className="flex flex-row items-center gap-2 pb-2">
												{message.role === "assistant" ? (
													<div className="p-1 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-lg">
														<Bot className="w-4 h-4 text-primary-600" />
													</div>
												) : (
													<div className="p-1 bg-white/20 rounded-lg">
														<MessageSquare className="w-4 h-4 text-white" />
													</div>
												)}
												<span
													className={`text-xs font-medium ${message.role === "user" ? "text-white/80" : "text-default-500"}`}
												>
													{message.role === "user" ? "You" : "AI"}
												</span>
											</CardHeader>
											<CardBody className="space-y-2 pt-0">
												{message.parts.map((part, partIndex) => {
													// Text content
													if (part.type === "text" && part.text) {
														return (
															<div
																key={`${message.id}-text-${partIndex}`}
																className={`text-sm ${message.role === "user" ? "text-white" : "text-default-700"}`}
															>
																<p className="whitespace-pre-wrap m-0">
																	{part.text}
																</p>
															</div>
														);
													}

													// Tool call
													if (part.type === "tool-call") {
														return (
															<Card
																key={`${message.id}-tool-${partIndex}`}
																className="bg-warning-50 border-l-2 border-warning"
															>
																<CardBody className="p-2">
																	<div className="flex items-start gap-2">
																		<Chip
																			color="warning"
																			size="sm"
																			variant="flat"
																		>
																			<Zap className="w-3 h-3 mr-1" />
																			Tool
																		</Chip>
																		<div className="flex-1 space-y-1">
																			<p className="font-semibold text-xs">
																				{/* @ts-expect-error Exists */}
																				{part.toolName}
																			</p>
																			<pre className="text-xs bg-white p-1 rounded overflow-x-auto">
																				{/* @ts-expect-error Exists */}
																				{JSON.stringify(part.args, null, 2)}
																			</pre>
																		</div>
																	</div>
																</CardBody>
															</Card>
														);
													}

													// Tool result
													if (part.type === "tool-result") {
														return (
															<Card
																key={`${message.id}-result-${partIndex}`}
																className="bg-success-50 border-l-2 border-success"
															>
																<CardBody className="p-2">
																	<div className="flex items-start gap-2">
																		<Chip
																			color="success"
																			size="sm"
																			variant="flat"
																		>
																			✅
																		</Chip>
																		<div className="flex-1 space-y-1">
																			<p className="font-semibold text-xs">
																				{/* @ts-expect-error Exists */}
																				{part.toolName}
																			</p>
																			<pre className="text-xs bg-white p-1 rounded overflow-x-auto max-h-24">
																				{/* @ts-expect-error Exists */}
																				{JSON.stringify(part.result, null, 2)}
																			</pre>
																		</div>
																	</div>
																</CardBody>
															</Card>
														);
													}

													return null;
												})}
											</CardBody>
										</Card>
									</div>
								))}

								{status === "streaming" && (
									<div className="flex justify-start">
										<Card className="bg-white">
											<CardBody className="flex flex-row items-center gap-3 p-3">
												<Spinner size="sm" color="primary" />
												<p className="text-xs text-default-500">
													AI is processing...
												</p>
											</CardBody>
										</Card>
									</div>
								)}
							</CardBody>

							{/* Input Area */}
							<div className="border-t p-3 bg-white">
								<div className="flex gap-2">
									<Textarea
										value={input}
										onChange={(e) => setInput(e.target.value)}
										onKeyDown={(e) => {
											if (e.key === "Enter" && !e.shiftKey) {
												e.preventDefault();
												handleSend();
											}
										}}
										placeholder="Ask me anything..."
										className="flex-1"
										minRows={1}
										maxRows={3}
										disabled={status === "streaming"}
									/>
									<div className="flex flex-col gap-1">
										{status === "streaming" ? (
											<Button
												size="sm"
												color="danger"
												variant="flat"
												onPress={() => stop()}
											>
												Stop
											</Button>
										) : (
											<Button
												size="sm"
												color="primary"
												onPress={handleSend}
												isDisabled={!input.trim()}
												startContent={<Sparkles className="w-4 h-4" />}
											>
												Send
											</Button>
										)}
									</div>
								</div>
								<p className="text-xs text-default-400 mt-1">
									Enter to send • Shift+Enter for new line
								</p>
							</div>
						</Card>
					</motion.div>
				)}
			</AnimatePresence>
		</>
	);
}
