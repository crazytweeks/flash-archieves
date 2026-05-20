"use client";

import { useChat } from "@ai-sdk/react";
import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Input } from "@heroui/input";
import { Spinner } from "@heroui/spinner";
import { DefaultChatTransport } from "ai";
import { useState } from "react";

export default function Page() {
	const [input, setInput] = useState("");

	const { messages, status, sendMessage } = useChat({
		transport: new DefaultChatTransport({
			api: "/api/completion",
		}),
	});

	const handleSend = () => {
		if (!input.trim()) return;
		sendMessage({
			parts: [{ type: "text", text: input }],
		});
		setInput("");
	};

	return (
		<div className="container mx-auto max-w-5xl p-4 space-y-4">
			{/* Header */}
			<Card>
				<CardHeader className="flex flex-col items-start gap-2">
					<h1 className="text-2xl font-bold">AI Completion Test</h1>
					<p className="text-sm text-default-500">
						Testing live streaming with tool calling, reasoning, and MCP
						integration
					</p>
				</CardHeader>
			</Card>

			{/* Messages Area */}
			<div className="space-y-4 min-h-[400px]">
				{messages.length === 0 && (
					<Card>
						<CardBody className="text-center py-12">
							<p className="text-default-400">
								Start a conversation to see live streaming, tool calls, and
								reasoning steps
							</p>
						</CardBody>
					</Card>
				)}

				{messages.map((message, index) => (
					<Card
						key={`message-${message.id ?? index}-card`}
						className={
							message.role === "user" ? "bg-primary-50" : "bg-default-50"
						}
					>
						<CardHeader className="flex justify-between items-center">
							<Chip
								color={message.role === "user" ? "primary" : "secondary"}
								variant="flat"
								size="sm"
							>
								{message.role === "user" ? "👤 You" : "🤖 Assistant"}
							</Chip>
							<span className="text-xs text-default-400">
								{new Date().toLocaleTimeString()}
							</span>
						</CardHeader>
						<CardBody className="space-y-3">
							{message.parts.map((part, partIndex) => {
								// Text content
								if (part.type === "text" && part.text) {
									return (
										<div
											key={`${message.id}-text-${partIndex}`}
											className="prose prose-sm max-w-none"
										>
											<p className="whitespace-pre-wrap">{part.text}</p>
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
											<CardBody>
												<div className="flex items-start gap-3">
													<Chip color="warning" size="sm" variant="flat">
														🔧 Tool Call
													</Chip>
													<div className="flex-1 space-y-2">
														<p className="font-semibold">{part.type}</p>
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
											<CardBody>
												<div className="flex items-start gap-3">
													<Chip color="success" size="sm" variant="flat">
														✅ Result
													</Chip>
													<div className="flex-1 space-y-2">
														<p className="font-semibold">{part.type}</p>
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
				))}

				{status === "streaming" && (
					<Card className="bg-default-50">
						<CardBody className="flex flex-row items-center gap-3">
							<Spinner size="sm" />
							<p className="text-sm text-default-500">AI is thinking...</p>
						</CardBody>
					</Card>
				)}
			</div>

			{/* Input Area */}
			<Card className="sticky bottom-4">
				<CardBody>
					<div className="flex gap-2">
						<Input
							value={input}
							onChange={(e) => setInput(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === "Enter" && !e.shiftKey) {
									e.preventDefault();
									handleSend();
								}
							}}
							placeholder="Type your message... (Press Enter to send)"
							className="flex-1"
							disabled={status === "streaming"}
						/>
						<Button
							color="primary"
							onPress={handleSend}
							isLoading={status === "streaming"}
							isDisabled={!input.trim() || status === "streaming"}
						>
							Send
						</Button>
					</div>
					<p className="text-xs text-default-400 mt-2">
						Press Enter to send • Shift+Enter for new line
					</p>
				</CardBody>
			</Card>
		</div>
	);
}
