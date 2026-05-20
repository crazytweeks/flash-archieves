"use client";

import { Button } from "@heroui/button";
import { AnimatePresence, motion } from "framer-motion";
import { MessageSquare } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { AIChatOverlayBlockProps } from "@/payload-types";
import { cn } from "@/utils/ui";
import type { ChatInputOptions } from "../chat/ChatInput";
import { ChatInterface } from "../chat/ChatInterface";
import { getAIService } from "../services/AIService";

interface AIChatOverlayComponentProps extends AIChatOverlayBlockProps {
	className?: string;
}

const STORAGE_KEY = "ai-chat-overlay-state";

export function AIChatOverlayComponent({
	title = "AI Assistant",
	description,
	position = "bottom-right",
	autoOpen = false,
	className,
}: AIChatOverlayComponentProps) {
	// Initialize state from localStorage or autoOpen prop
	const [isOpen, setIsOpen] = useState(() => {
		if (typeof window === "undefined") return autoOpen;
		try {
			const stored = localStorage.getItem(STORAGE_KEY);
			if (stored !== null) {
				return JSON.parse(stored).isOpen;
			}
		} catch (error) {
			console.error("Failed to load chat state from localStorage:", error);
		}
		return autoOpen;
	});
	const [isMinimized, setIsMinimized] = useState(false);
	const [isMaximized, setIsMaximized] = useState(false);

	// Persist state to localStorage whenever it changes
	useEffect(() => {
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify({ isOpen }));
		} catch (error) {
			console.error("Failed to save chat state to localStorage:", error);
		}
	}, [isOpen]);

	const aiService = getAIService();

	const handleSendMessage = useCallback(
		async (message: string, options?: ChatInputOptions) => {
			try {
				// Use the AI service to send the message
				const response = await aiService.sendMessage(message, options);
				return response;
			} catch (error) {
				console.error("Failed to send message:", error);
				throw error;
			}
		},
		[aiService],
	);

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
							size="sm"
							color="primary"
							variant="shadow"
							isIconOnly
							onPress={handleToggle}
							className="h-14 w-14 rounded-full shadow-2xl"
							aria-label="Open AI Chat"
						>
							<MessageSquare className="w-6 h-6" />
						</Button>

						{description && !isOpen && (
							<motion.div
								initial={{ opacity: 0, x: -10 }}
								animate={{ opacity: 1, x: 0 }}
								className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-default-100 dark:bg-default-50 px-3 py-2 rounded-lg shadow-lg whitespace-nowrap text-sm max-w-xs"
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
								? "inset-4 w-auto h-auto"
								: position === "center"
									? "w-[90vw] h-[80vh] max-w-4xl max-h-[800px]"
									: "w-[400px] h-[600px]",
							!isMaximized && getPositionClasses(),
							isMaximized &&
								"top-4 left-4 right-4 bottom-4 transform-none translate-x-0 translate-y-0",
							className,
						)}
					>
						<ChatInterface
							title={title}
							isMinimized={false}
							isMaximized={isMaximized}
							onToggleMinimize={handleMinimize}
							onToggleMaximize={handleMaximize}
							onClose={handleClose}
							onSendMessage={handleSendMessage}
						/>
					</motion.div>
				)}
			</AnimatePresence>

			{/* Backdrop for center position */}
			{isOpen && !isMinimized && position === "center" && (
				<motion.div
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
					onClick={handleClose}
				/>
			)}
		</>
	);
}
