"use client";

import { cn } from "@/utils/ui";
import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { Checkbox } from "@heroui/checkbox";
import { Chip } from "@heroui/chip";
import { Textarea } from "@heroui/input";
import { Kbd } from "@heroui/kbd";
import { Tooltip } from "@heroui/tooltip";
import { Paperclip, Send, Wrench } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

interface AvailableTool {
	name: string;
	description: string;
}

export interface ChatInputProps {
	onSendMessage: (message: string, options?: ChatInputOptions) => void;
	isLoading?: boolean;
	placeholder?: string;
	maxLength?: number;
	className?: string;
}

export interface ChatInputOptions {
	attachments?: File[];
	enableTools?: boolean;
	selectedTools?: string[];
}

export function ChatInput({
	onSendMessage,
	isLoading = false,
	placeholder = "Type your message...",
	maxLength = 2000,
	className,
}: ChatInputProps) {
	const [message, setMessage] = useState("");
	const [attachments, setAttachments] = useState<File[]>([]);
	const [availableTools, setAvailableTools] = useState<AvailableTool[]>([]);
	const [selectedTools, setSelectedTools] = useState<string[]>([]);
	const [toolsExpanded, setToolsExpanded] = useState(false);
	const [isLoadingTools, setIsLoadingTools] = useState(false);
	const textareaRef = useRef<HTMLTextAreaElement>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);

	// Fetch available tools on mount
	useEffect(() => {
		const fetchTools = async () => {
			setIsLoadingTools(true);
			try {
				const response = await fetch("/api/ai/chat-with-tools");
				if (response.ok) {
					const data = await response.json();
					if (data.tools && Array.isArray(data.tools)) {
						setAvailableTools(data.tools);
					}
				}
			} catch (error) {
				console.error("Failed to fetch tools:", error);
			} finally {
				setIsLoadingTools(false);
			}
		};
		fetchTools();
	}, []);

	const handleSend = useCallback(() => {
		if (message.trim() && !isLoading) {
			onSendMessage(message.trim(), {
				attachments: attachments,
				enableTools: selectedTools.length > 0,
				selectedTools: selectedTools,
			});
			setMessage("");
			setAttachments([]);
			// Focus back to textarea
			textareaRef.current?.focus();
		}
	}, [message, isLoading, onSendMessage, attachments, selectedTools]);

	const handleKeyPress = useCallback(
		(e: React.KeyboardEvent) => {
			if (e.key === "Enter" && !e.shiftKey) {
				e.preventDefault();
				handleSend();
			}
		},
		[handleSend],
	);

	const handleFileSelect = useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			const files = Array.from(e.target.files || []);
			setAttachments((prev) => [...prev, ...files]);
			// Reset file input
			if (fileInputRef.current) {
				fileInputRef.current.value = "";
			}
		},
		[],
	);

	const removeAttachment = useCallback((index: number) => {
		setAttachments((prev) => prev.filter((_, i) => i !== index));
	}, []);

	const canSend = message.trim().length > 0 && !isLoading;

	const toggleTool = useCallback((toolName: string) => {
		setSelectedTools((prev) =>
			prev.includes(toolName)
				? prev.filter((t) => t !== toolName)
				: [...prev, toolName],
		);
	}, []);

	return (
		<Card className={cn("w-full", className)}>
			<CardBody className="p-4 space-y-3">
				{/* Tool Selection - Compact Mode */}
				{availableTools.length > 0 && (
					<div className="flex items-center gap-2 flex-wrap">
						<Button
							isIconOnly
							size="sm"
							variant="flat"
							onPress={() => setToolsExpanded(!toolsExpanded)}
							className="relative"
						>
							<Wrench className="w-4 h-4" />
							{selectedTools.length > 0 && (
								<span className="absolute -top-1 -right-1 bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
									{selectedTools.length}
								</span>
							)}
						</Button>
						
						{/* Selected tools chips - Show inline */}
						{selectedTools.length > 0 && !toolsExpanded && (
							<div className="flex flex-wrap gap-1">
								{selectedTools.slice(0, 3).map((toolName) => (
									<Chip
										key={toolName}
										size="sm"
										variant="flat"
										color="primary"
										onClose={() => toggleTool(toolName)}
										className="text-xs"
									>
										{toolName.replace('_', ' ')}
									</Chip>
								))}
								{selectedTools.length > 3 && (
									<Chip size="sm" variant="flat" className="text-xs">
										+{selectedTools.length - 3}
									</Chip>
								)}
							</div>
						)}

						{toolsExpanded && (
							<div className="space-y-2">
								{/* Select All / Clear All Button */}
								{availableTools.length > 0 && (
									<div className="flex justify-end px-3">
										<Button
											size="sm"
											variant="light"
											onPress={() => {
												if (selectedTools.length === availableTools.length) {
													setSelectedTools([]);
												} else {
													setSelectedTools(availableTools.map((t) => t.name));
												}
											}}
										>
											{selectedTools.length === availableTools.length
												? "Clear All"
												: "Select All"}
										</Button>
									</div>
								)}

								<div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 bg-default-100 rounded-lg max-h-48 overflow-y-auto">
									{isLoadingTools ? (
										<div className="col-span-full text-center text-sm text-default-500">
											Loading tools...
										</div>
									) : (
										availableTools.map((tool) => (
											<Checkbox
												key={tool.name}
												size="sm"
												isSelected={selectedTools.includes(tool.name)}
												onValueChange={() => toggleTool(tool.name)}
											>
												<div className="flex flex-col">
													<span className="text-sm font-medium">
														{tool.name}
													</span>
													<span className="text-xs text-default-500">
														{tool.description}
													</span>
												</div>
											</Checkbox>
										))
									)}
							</div>
						</div>
					)}
					</div>
				)}				{/* Attachments */}
				{attachments.length > 0 && (
					<div className="flex flex-wrap gap-2">
						{attachments.map((file, index) => (
							<Chip
								key={`${file.name}-${index}`}
								size="sm"
								variant="flat"
								color="secondary"
								onClose={() => removeAttachment(index)}
							>
								{file.name}
							</Chip>
						))}
					</div>
				)}

				{/* Input Area */}
				<div className="relative">
					<Textarea
						ref={textareaRef}
						value={message}
						onValueChange={setMessage}
						onKeyDown={handleKeyPress}
						placeholder={placeholder}
						maxLength={maxLength}
						minRows={1}
						maxRows={6}
						variant="bordered"
						classNames={{
							base: "w-full",
							input: "resize-none",
						}}
						endContent={
							<div className="flex items-center gap-1">
								{/* File Attachment */}
								<Tooltip content="Attach files">
									<Button
										isIconOnly
										size="sm"
										variant="light"
										onPress={() => fileInputRef.current?.click()}
									>
										<Paperclip className="w-4 h-4" />
									</Button>
								</Tooltip>

								{/* Send Button */}
								<Tooltip
									content={canSend ? "Send message" : "Type a message to send"}
								>
									<Button
										isIconOnly
										size="sm"
										color="primary"
										variant={canSend ? "solid" : "light"}
										isDisabled={!canSend}
										isLoading={isLoading}
										onPress={handleSend}
									>
										<Send className="w-4 h-4" />
									</Button>
								</Tooltip>
							</div>
						}
					/>

					{/* Hidden file input */}
					<input
						ref={fileInputRef}
						type="file"
						multiple
						className="hidden"
						onChange={handleFileSelect}
						accept="image/*,.pdf,.txt,.md,.json"
					/>
				</div>

				{/* Footer with shortcuts and character count */}
				<div className="flex items-center justify-between text-xs text-default-500">
					<div className="flex items-center gap-2">
						<span>Press</span>
						<Kbd keys={["enter"]}>Enter</Kbd>
						<span>to send,</span>
						<Kbd keys={["shift", "enter"]}>Shift + Enter</Kbd>
						<span>for new line</span>
					</div>
					<span>
						{message.length}/{maxLength}
					</span>
				</div>
			</CardBody>
		</Card>
	);
}
