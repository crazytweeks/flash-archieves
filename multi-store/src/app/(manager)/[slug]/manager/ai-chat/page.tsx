"use client";

import { useChat } from "@ai-sdk/react";
import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Textarea } from "@heroui/input";
import { Spinner } from "@heroui/spinner";
import { Tooltip } from "@heroui/tooltip";
import { DefaultChatTransport } from "ai";
import {
	Bot,
	Download,
	MessageSquare,
	RefreshCw,
	Sparkles,
	Trash2,
	Zap,
} from "lucide-react";
import { useState } from "react";

export default function AIChatPage() {
	const [input, setInput] = useState("");

	const { messages, status, sendMessage, stop } = useChat({
		transport: new DefaultChatTransport({
			api: "/api/ai/chat-mcp",
		}),
		onFinish: (message) => {
			console.log("[AI Chat UI] Message finished:", message);
		},
	});

	// Debug: Log messages whenever they change
	console.log("[AI Chat UI] Current messages:", messages);
	console.log("[AI Chat UI] Status:", status);

	const handleSend = () => {
		if (!input.trim()) return;
		sendMessage({
			parts: [{ type: "text", text: input }],
		});
		setInput("");
	};

	const handleClear = () => {
		window.location.reload();
	};

	const handleExport = () => {
		const chatData = JSON.stringify(messages, null, 2);
		const blob = new Blob([chatData], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `ai-chat-export-${Date.now()}.json`;
		a.click();
		URL.revokeObjectURL(url);
	};

	const quickActions = [
		{
			label: "List all products",
			prompt: "Show me all products in the system",
			icon: "📦",
		},
		{
			label: "Create new item",
			prompt:
				"Create a new item with name 'Premium Wireless Mouse' and SKU 'MOUSE-001'",
			icon: "➕",
		},
		{
			label: "Search items",
			prompt: "Search for items containing 'laptop'",
			icon: "🔍",
		},
		{
			label: "Get statistics",
			prompt: "Give me statistics about products and items",
			icon: "📊",
		},
	];

	return (
		<div className="flex flex-col h-[calc(100vh-80px)] bg-gradient-to-br from-gray-50 to-gray-100">
			{/* Header */}
			<Card className="rounded-none border-b">
				<CardHeader className="flex flex-row items-center justify-between">
					<div className="flex items-center gap-3">
						<div className="p-2 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg">
							<Sparkles className="w-6 h-6 text-white" />
						</div>
						<div>
							<h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
								AI Chat Assistant
							</h1>
							<p className="text-sm text-default-500">
								Powered by GPT-4o with MCP Tools
							</p>
						</div>
					</div>
					<div className="flex items-center gap-2">
						<Chip
							color={status === "streaming" ? "success" : "default"}
							variant="dot"
							size="sm"
						>
							{status === "streaming" ? "Streaming" : "Ready"}
						</Chip>
						<Tooltip content="Reload last message">
							<Button
								isIconOnly
								size="sm"
								variant="light"
								// onPress={() => reload()}
								isDisabled={messages.length === 0}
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
							>
								<Download className="w-4 h-4" />
							</Button>
						</Tooltip>
						<Tooltip content="Clear chat">
							<Button
								isIconOnly
								size="sm"
								variant="light"
								color="danger"
								onPress={handleClear}
								isDisabled={messages.length === 0}
							>
								<Trash2 className="w-4 h-4" />
							</Button>
						</Tooltip>
					</div>
				</CardHeader>
			</Card>

			{/* Messages Area */}
			<div className="flex-1 overflow-y-auto p-4 space-y-4">
				{messages.length === 0 && (
					<div className="h-full flex flex-col items-center justify-center space-y-6">
						<div className="text-center space-y-2">
							<div className="inline-flex p-4 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-2xl">
								<Bot className="w-12 h-12 text-primary-600" />
							</div>
							<h2 className="text-xl font-semibold">Start a conversation</h2>
							<p className="text-default-500 max-w-md">
								Ask me anything about your products, items, or use the quick
								actions below
							</p>
						</div>

						{/* Quick Actions */}
						<div className="grid grid-cols-2 gap-3 max-w-2xl">
							{quickActions.map((action) => (
								<Card
									key={action.label}
									isPressable
									className="hover:scale-105 transition-transform"
									onPress={() => {
										setInput(action.prompt);
									}}
								>
									<CardBody className="flex flex-row items-center gap-3 p-4">
										<span className="text-2xl">{action.icon}</span>
										<div className="flex-1">
											<p className="font-medium text-sm">{action.label}</p>
										</div>
									</CardBody>
								</Card>
							))}
						</div>
					</div>
				)}

				{messages.map((message, index) => (
					<div
						key={`message-${message.id ?? index}`}
						className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
					>
						<Card
							className={`max-w-[80%] ${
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
									{message.role === "user" ? "You" : "AI Assistant"}
								</span>
								<span
									className={`text-xs ml-auto ${message.role === "user" ? "text-white/60" : "text-default-400"}`}
								>
									{new Date().toLocaleTimeString()}
								</span>
							</CardHeader>
							<CardBody className="space-y-3 pt-0">
								{message.parts.map((part, partIndex) => {
									// Text content
									if (part.type === "text" && part.text) {
										return (
											<div
												key={`${message.id}-text-${partIndex}`}
												className={`prose prose-sm max-w-none ${message.role === "user" ? "text-white prose-invert" : ""}`}
											>
												<p className="whitespace-pre-wrap m-0">{part.text}</p>
											</div>
										);
									}

									// Tool call
									if (part.type === "tool-call") {
										return (
											<Card
												key={`${message.id}-tool-${partIndex}`}
												className="bg-warning-50 border-l-4 border-warning"
											>
												<CardBody className="p-3">
													<div className="flex items-start gap-2">
														<Chip color="warning" size="sm" variant="flat">
															<Zap className="w-3 h-3 mr-1" />
															Tool Call
														</Chip>
														<div className="flex-1 space-y-2">
															<p className="font-semibold text-sm">
																{part.type}
															</p>
															<pre className="text-xs bg-white p-2 rounded overflow-x-auto">
																{JSON.stringify(part, null, 2)}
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
												className="bg-success-50 border-l-4 border-success"
											>
												<CardBody className="p-3">
													<div className="flex items-start gap-2">
														<Chip color="success" size="sm" variant="flat">
															✅ Result
														</Chip>
														<div className="flex-1 space-y-2">
															<p className="font-semibold text-sm">
																{part.type}
															</p>
															<pre className="text-xs bg-white p-2 rounded overflow-x-auto max-h-48">
																{JSON.stringify(part, null, 2)}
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
							<CardBody className="flex flex-row items-center gap-3 p-4">
								<Spinner size="sm" color="primary" />
								<p className="text-sm text-default-500">
									AI is thinking and processing...
								</p>
							</CardBody>
						</Card>
					</div>
				)}
			</div>

			{/* Input Area */}
			<Card className="rounded-none border-t">
				<CardBody className="p-4">
					<div className="flex gap-3">
						<Textarea
							value={input}
							onChange={(e) => setInput(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === "Enter" && !e.shiftKey) {
									e.preventDefault();
									handleSend();
								}
							}}
							placeholder="Ask me anything... (Press Enter to send, Shift+Enter for new line)"
							className="flex-1"
							minRows={1}
							maxRows={4}
							disabled={status === "streaming"}
						/>
						<div className="flex flex-col gap-2">
							{status === "streaming" ? (
								<Button
									color="danger"
									variant="flat"
									onPress={() => stop()}
									startContent={<RefreshCw className="w-4 h-4" />}
								>
									Stop
								</Button>
							) : (
								<Button
									color="primary"
									onPress={handleSend}
									isDisabled={!input.trim()}
									startContent={<Sparkles className="w-4 h-4" />}
									className="h-full"
								>
									Send
								</Button>
							)}
						</div>
					</div>
					<div className="flex items-center justify-between mt-2">
						<p className="text-xs text-default-400">
							💡 Tip: Try asking to create items, search products, or get
							statistics
						</p>
						<p className="text-xs text-default-400">
							{input.length > 0 && `${input.length} characters`}
						</p>
					</div>
				</CardBody>
			</Card>
		</div>
	);
}
