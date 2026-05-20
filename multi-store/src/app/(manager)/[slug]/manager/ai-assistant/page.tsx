"use client";

import type { ChatInputOptions } from "@/components/ai/chat/ChatInput";
import { ChatInterface } from "@/components/ai/chat/ChatInterface";
import { getAIService } from "@/components/ai/services/AIService";
import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Divider } from "@heroui/divider";
import { Bot, Download, Sparkles, Trash2 } from "lucide-react";
import { useCallback, useState } from "react";

export default function AIAssistantPage() {
	const [aiService] = useState(() => getAIService());
	const [isFullScreen, setIsFullScreen] = useState(false);
	const [messages, setMessages] = useState<Array<import("@/components/ai/chat/ChatInterface").ChatMessageData>>([]);

	const handleSendMessage = useCallback(
		async (message: string, options?: ChatInputOptions) => {
			try {
				// Add user message first
				const userMessage: import("@/components/ai/chat/ChatInterface").ChatMessageData = {
					id: `user-${Date.now()}`,
					content: message,
					role: "user" as const,
					timestamp: new Date(),
				};
				setMessages(prev => [...prev, userMessage]);

				// Create initial assistant message
				const messageId = `assistant-${Date.now()}`;
				
				// Create and add assistant message immediately
				const assistantMessage: import("@/components/ai/chat/ChatInterface").ChatMessageData = {
					id: messageId,
					content: "",
					role: "assistant" as const,
					timestamp: new Date(),
					isStreaming: true,
					statusMessage: "Analyzing...",
					toolCalls: [],
				};

				// Add message to messages array so it appears immediately
				setMessages(prev => [...prev, assistantMessage]);

				// Use streaming with tool support and update in real-time
				for await (const chunk of aiService.sendMessageStream(message, options)) {
					if (chunk.type === "status") {
						// Update status message
						setMessages(prev => prev.map(msg => 
							msg.id === messageId 
								? { ...msg, statusMessage: chunk.message }
								: msg
						));
					} else if (chunk.type === "retry_progress") {
						// Show retry progress in real-time
						const statusIcon = chunk.status === "executing" ? "⚡" :
							chunk.status === "error" ? "❌" :
							chunk.status === "analyzing" ? "🔍" :
							chunk.status === "retrying" ? "🔄" :
							chunk.status === "failed" ? "💔" : "⏳";
						
						const statusMsg = `${statusIcon} ${chunk.message} (${chunk.attempt}/${chunk.maxAttempts})`;
						
						setMessages(prev => prev.map(msg => 
							msg.id === messageId 
								? { ...msg, statusMessage: statusMsg }
								: msg
						));
					} else if (chunk.type === "tool_call_start") {
						// Add new tool call
						const newToolCall: import("@/components/ai/chat/ChatMessage").ToolCall = { 
							id: chunk.id, 
							name: chunk.name, 
							arguments: chunk.arguments,
							result: undefined, 
							status: "pending" as const,
						};
						setMessages(prev => prev.map(msg => 
							msg.id === messageId 
								? { 
									...msg, 
									statusMessage: `Calling ${chunk.name}...`,
									toolCalls: [...(msg.toolCalls || []), newToolCall]
								}
								: msg
						));
					} else if (chunk.type === "tool_call_result") {
						// Update tool call result
						setMessages(prev => prev.map(msg => {
							if (msg.id !== messageId) return msg;
							
							const updatedToolCalls = (msg.toolCalls || []).map(tc => 
								tc.id === chunk.id 
									? { 
										...tc, 
										result: chunk.result, 
										status: chunk.status as "pending" | "success" | "error",
										error: chunk.status === "error" 
											? (typeof chunk.result === "string" ? chunk.result : "Tool execution failed")
											: undefined
									}
									: tc
							);
							
							return { ...msg, toolCalls: updatedToolCalls };
						}));
					} else if (chunk.type === "content") {
						// Stream content word by word
						setMessages(prev => prev.map(msg => 
							msg.id === messageId 
								? { 
									...msg, 
									content: msg.content + chunk.content,
									statusMessage: undefined
								}
								: msg
						));
					} else if (chunk.type === "done") {
						// Mark as done
						setMessages(prev => prev.map(msg => 
							msg.id === messageId 
								? { ...msg, isStreaming: false, statusMessage: undefined }
								: msg
						));
					} else if (chunk.type === "error") {
						// Show error
						setMessages(prev => prev.map(msg => 
							msg.id === messageId 
								? { 
									...msg, 
									content: `Error: ${chunk.message}`,
									isStreaming: false,
									statusMessage: undefined
								}
								: msg
						));
					}
				}

				// Return the final message (for ChatInterface compatibility)
				return messages.find(m => m.id === messageId) || assistantMessage;
			} catch (error) {
				console.error("Failed to send message:", error);
				throw error;
			}
		},
		[aiService, messages],
	);

	const handleClearHistory = useCallback(() => {
		aiService.clearHistory();
		// Optionally notify user or trigger UI update
		console.log("Conversation history cleared");
	}, [aiService]);

	const handleExportHistory = useCallback(() => {
		const history = aiService.exportHistory();
		const blob = new Blob([history], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `ai-chat-history-${new Date().toISOString()}.json`;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
	}, [aiService]);

	return (
		<div className={isFullScreen ? "fixed inset-0 z-50 bg-background" : "min-h-screen bg-gradient-to-br from-background to-default-100 p-6"}>
			<div className={isFullScreen ? "h-full flex flex-col" : "max-w-7xl mx-auto space-y-6"}>
				{/* Header */}
				{!isFullScreen && (
				<Card className="bg-gradient-to-r from-primary-50 to-secondary-50 dark:from-primary-950 dark:to-secondary-950 border-none">
					<CardHeader className="flex-col items-start gap-3 p-6">
						<div className="flex items-center gap-3">
							<div className="p-3 bg-primary rounded-lg">
								<Bot className="w-6 h-6 text-white" />
							</div>
							<div>
								<h1 className="text-2xl font-bold">AI Assistant</h1>
								<p className="text-default-600 text-sm">
									Intelligent assistant with tool calling capabilities
								</p>
							</div>
						</div>

						<div className="flex flex-wrap gap-2 mt-2">
							<Chip
								startContent={<Sparkles className="w-3 h-3" />}
								variant="flat"
								color="success"
							>
								AI-Powered Chat
							</Chip>
						</div>
					</CardHeader>
				</Card>
				)}

				{/* Main Content - Two Column Layout */}
				<div className={isFullScreen ? "flex-1 flex" : "grid grid-cols-1 lg:grid-cols-3 gap-6"}>
					{/* Chat Interface - Main Column */}
					<div className={isFullScreen ? "flex-1" : "lg:col-span-2"}>
						<ChatInterface
							title="AI Multi-Store Manager"
							messages={messages}
							onSendMessage={handleSendMessage}
							isMaximized={isFullScreen}
							onToggleMaximize={() => setIsFullScreen(!isFullScreen)}
							className={isFullScreen ? "h-full" : "h-[700px]"}
						/>
					</div>

					{/* Sidebar - Actions & Info */}
					{!isFullScreen && (
					<div className="space-y-6">
						{/* Quick Actions */}
						<Card>
							<CardHeader className="pb-2">
								<h3 className="text-lg font-semibold">Quick Actions</h3>
							</CardHeader>
							<Divider />
							<CardBody className="space-y-2">
								<Button
									className="w-full justify-start"
									variant="flat"
									color="danger"
									startContent={<Trash2 className="w-4 h-4" />}
									onPress={handleClearHistory}
								>
									Clear History
								</Button>
								<Button
									className="w-full justify-start"
									variant="flat"
									color="primary"
									startContent={<Download className="w-4 h-4" />}
									onPress={handleExportHistory}
								>
									Export Conversation
								</Button>
							</CardBody>
						</Card>

						{/* Tips */}
						<Card className="bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-primary-950 dark:to-secondary-950 border-none">
							<CardHeader className="pb-2">
								<h3 className="text-lg font-semibold flex items-center gap-2">
									<Sparkles className="w-5 h-5 text-primary" />
									Tips
								</h3>
							</CardHeader>
							<Divider />
							<CardBody className="space-y-2 text-sm text-default-600">
								<p>• Use natural language to interact with the AI</p>
								<p>• Ask questions about your store</p>
								<p>• Get help with product management</p>
								<p>• Export conversations for your records</p>
							</CardBody>
						</Card>
					</div>
					)}
				</div>
			</div>
		</div>
	);
}
