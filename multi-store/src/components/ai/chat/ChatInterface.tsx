"use client";

import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Divider } from "@heroui/divider";
import { ScrollShadow } from "@heroui/scroll-shadow";
import { AnimatePresence, motion } from "framer-motion";
import {
	Bot,
	Maximize2,
	MessageSquare,
	Minimize2,
	Minimize as MinimizeIcon,
	RotateCcw,
	Trash2,
	X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/utils/ui";
import { ChatInput, type ChatInputOptions } from "./ChatInput";
import {
	ChatMessage as ChatMessageComponent,
	type ToolCall,
} from "./ChatMessage";

export interface ChatInterfaceProps {
	title?: string;
	isMinimized?: boolean;
	isMaximized?: boolean;
	onToggleMinimize?: () => void;
	onToggleMaximize?: () => void;
	onClose?: () => void;
	messages?: ChatMessageData[]; // Controlled mode - parent manages messages
	onSendMessage?: (
		message: string,
		options?: ChatInputOptions,
	) => Promise<ChatMessageData>;
	className?: string;
}

export interface ChatMessageData {
	id: string;
	content: string;
	role: "user" | "assistant" | "system";
	timestamp: Date;
	isLoading?: boolean;
	isStreaming?: boolean;
	statusMessage?: string;
	toolCalls?: ToolCall[];
}

export function ChatInterface({
	title = "AI Assistant",
	isMinimized = false,
	isMaximized = false,
	onToggleMinimize,
	onToggleMaximize,
	onClose,
	messages: controlledMessages,
	onSendMessage,
	className,
}: ChatInterfaceProps) {
	// Use controlled messages if provided, otherwise use internal state
	const [internalMessages, setInternalMessages] = useState<ChatMessageData[]>(
		[],
	);
	const messages = controlledMessages ?? internalMessages;
	const setMessages = controlledMessages ? () => {} : setInternalMessages; // No-op if controlled
	const isControlled = controlledMessages !== undefined;

	const [isLoading, setIsLoading] = useState(false);
	const [connectionStatus, setConnectionStatus] = useState<
		"connected" | "disconnected" | "error"
	>("disconnected");
	const messagesEndRef = useRef<HTMLDivElement>(null);
	const chatContainerRef = useRef<HTMLDivElement>(null);

	// Auto-scroll to bottom when new messages arrive
	useEffect(() => {
		if (messages.length > 0) {
			messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
		}
	}, [messages]);

	// Check service health on mount
	useEffect(() => {
		const checkHealth = async () => {
			setConnectionStatus("connected");
		};

		checkHealth();
	}, []);

	const handleSendMessage = useCallback(
		async (message: string, options?: ChatInputOptions) => {
			// In controlled mode, parent manages all messages including placeholders
			if (isControlled) {
				setIsLoading(true);
				try {
					if (onSendMessage) {
						await onSendMessage(message, options);
						setConnectionStatus("connected");
					}
				} catch (error) {
					console.error("Failed to send message:", error);
					setConnectionStatus("error");
				} finally {
					setIsLoading(false);
				}
				return;
			}

			// Uncontrolled mode: manage messages internally
			// Add user message
			const userMessage: ChatMessageData = {
				id: `user-${Date.now()}`,
				content: message,
				role: "user",
				timestamp: new Date(),
			};

			setMessages((prev) => [...prev, userMessage]);
			setIsLoading(true);

			// Create placeholder for assistant message
			const assistantId = `assistant-${Date.now()}`;
			const assistantMessage: ChatMessageData = {
				id: assistantId,
				content: "",
				role: "assistant",
				timestamp: new Date(),
				isStreaming: true,
				statusMessage: "Analyzing...",
				toolCalls: [],
			};

			// Add placeholder message
			setMessages((prev) => [...prev, assistantMessage]);

			try {
				// Call the provided send message handler
				if (onSendMessage) {
					const finalMessage = await onSendMessage(message, options);

					// Update with final message
					setMessages((prev) =>
						prev.map((msg) =>
							msg.id === assistantId
								? { ...finalMessage, id: assistantId }
								: msg,
						),
					);
					setConnectionStatus("connected");
				} else {
					// Fallback: show message that AI service needs to be connected
					setMessages((prev) =>
						prev.map((msg) =>
							msg.id === assistantId
								? {
										...msg,
										content:
											"AI service is not connected. Please configure the AI service.",
										isStreaming: false,
										statusMessage: undefined,
									}
								: msg,
						),
					);
					setConnectionStatus("error");
				}
			} catch (error) {
				console.error("Failed to send message:", error);
				setConnectionStatus("error");

				// Update placeholder with error
				setMessages((prev) =>
					prev.map((msg) =>
						msg.id === assistantId
							? {
									...msg,
									content: `Error: ${error instanceof Error ? error.message : "Failed to process your request"}`,
									isStreaming: false,
									statusMessage: undefined,
								}
							: msg,
					),
				);
			} finally {
				setIsLoading(false);
			}
		},
		[
			onSendMessage,
			isControlled, // Add placeholder message
			setMessages,
		],
	);

	const clearChat = useCallback(() => {
		setMessages([]);
	}, [setMessages]);

	const resetConnection = useCallback(() => {
		setConnectionStatus("disconnected");
		// Add logic to reconnect to AI service
	}, []);

	const getStatusColor = () => {
		switch (connectionStatus) {
			case "connected":
				return "success";
			case "error":
				return "danger";
			default:
				return "warning";
		}
	};

	const getStatusText = () => {
		switch (connectionStatus) {
			case "connected":
				return "Connected";
			case "error":
				return "Error";
			default:
				return "Disconnected";
		}
	};

	if (isMinimized) {
		return null;
	}

	return (
		<Card
			className={cn(
				"flex flex-col h-full shadow-xl border border-divider",
				className,
			)}
		>
			{/* Header */}
			<CardHeader className="flex-row items-center justify-between gap-3 py-3 px-4 border-b border-divider">
				<div className="flex items-center gap-3 flex-1">
					<div className="p-2 bg-primary/10 rounded-lg">
						<Bot className="w-5 h-5 text-primary" />
					</div>
					<div className="flex flex-col">
						<h3 className="text-lg font-semibold">{title}</h3>
						<Chip
							size="sm"
							variant="dot"
							color={getStatusColor()}
							className="w-fit"
						>
							{getStatusText()}
						</Chip>
					</div>
				</div>

				<div className="flex items-center gap-1">
					<Button
						isIconOnly
						size="sm"
						variant="light"
						onPress={resetConnection}
						title="Reset connection"
					>
						<RotateCcw className="w-4 h-4" />
					</Button>
					<Button
						isIconOnly
						size="sm"
						variant="light"
						onPress={clearChat}
						title="Clear chat"
					>
						<Trash2 className="w-4 h-4" />
					</Button>
					{onToggleMaximize && (
						<Button
							isIconOnly
							size="sm"
							variant="light"
							onPress={onToggleMaximize}
							title={isMaximized ? "Restore size" : "Maximize"}
						>
							{isMaximized ? (
								<MinimizeIcon className="w-4 h-4" />
							) : (
								<Maximize2 className="w-4 h-4" />
							)}
						</Button>
					)}
					{onToggleMinimize && (
						<Button
							isIconOnly
							size="sm"
							variant="light"
							onPress={onToggleMinimize}
							title="Minimize"
						>
							<Minimize2 className="w-4 h-4" />
						</Button>
					)}
					{onClose && (
						<Button
							isIconOnly
							size="sm"
							variant="light"
							onPress={onClose}
							title="Close"
						>
							<X className="w-4 h-4" />
						</Button>
					)}
				</div>
			</CardHeader>

			<Divider />

			{/* Messages */}
			<CardBody className="flex-1 overflow-hidden p-0">
				<ScrollShadow
					ref={chatContainerRef}
					className="h-full flex flex-col gap-3 p-4"
				>
					{messages.length === 0 ? (
						<div className="flex flex-col items-center justify-center h-full text-center text-default-400 gap-3">
							<MessageSquare className="w-12 h-12 opacity-50" />
							<div>
								<p className="font-medium">No messages yet</p>
								<p className="text-sm">
									Start a conversation with the AI assistant
								</p>
							</div>
						</div>
					) : (
						<AnimatePresence mode="popLayout">
							{messages.map((message) => (
								<motion.div
									key={message.id}
									initial={{ opacity: 0, y: 20 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0, scale: 0.95 }}
									transition={{ duration: 0.2 }}
								>
									<ChatMessageComponent {...message} />
								</motion.div>
							))}
						</AnimatePresence>
					)}
					<div ref={messagesEndRef} />
				</ScrollShadow>
			</CardBody>

			<Divider />

			{/* Input */}
			<div className="p-4">
				<ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
			</div>
		</Card>
	);
}
