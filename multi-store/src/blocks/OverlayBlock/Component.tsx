"use client";

import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import RichText from "@/components/RichText";
import type { OverlayBlock as OverlayBlockProps } from "@/payload-types";
import { cn } from "@/utils/ui";

interface OverlayComponentProps extends OverlayBlockProps {
	className?: string;
	onDismiss?: () => void;
}

const positionClasses = {
	top: "fixed top-0 left-0 right-0 z-50",
	bottom: "fixed bottom-0 left-0 right-0 z-50",
	center: "fixed inset-0 z-50 flex items-center justify-center p-4",
	"top-right": "fixed top-4 right-4 z-50 max-w-sm",
};

const styleClasses = {
	info: "bg-blue-500/90 text-white border-blue-600",
	success: "bg-green-500/90 text-white border-green-600",
	warning: "bg-yellow-500/90 text-black border-yellow-600",
	error: "bg-red-500/90 text-white border-red-600",
	custom: "",
};

const animations = {
	top: {
		initial: { y: -100, opacity: 0 },
		animate: { y: 0, opacity: 1 },
		exit: { y: -100, opacity: 0 },
	},
	bottom: {
		initial: { y: 100, opacity: 0 },
		animate: { y: 0, opacity: 1 },
		exit: { y: 100, opacity: 0 },
	},
	center: {
		initial: { scale: 0.8, opacity: 0 },
		animate: { scale: 1, opacity: 1 },
		exit: { scale: 0.8, opacity: 0 },
	},
	"top-right": {
		initial: { x: 100, opacity: 0 },
		animate: { x: 0, opacity: 1 },
		exit: { x: 100, opacity: 0 },
	},
};

export const OverlayBlockComponent: React.FC<OverlayComponentProps> = ({
	title,
	content,
	position = "top",
	style = "info",
	customBackgroundColor,
	dismissible = true,
	autoHide = false,
	autoHideDelay = 5,
	showBackdrop = false,
	button,
	enabled = true,
	className,
	onDismiss,
}) => {
	const [isVisible, setIsVisible] = useState(enabled);

	const handleDismiss = useCallback(() => {
		setIsVisible(false);
		onDismiss?.();
	}, [onDismiss]);

	useEffect(() => {
		if (autoHide && enabled) {
			const timer = setTimeout(
				() => {
					handleDismiss();
				},
				(autoHideDelay ?? 1) * 1000,
			);

			return () => clearTimeout(timer);
		}
	}, [autoHide, autoHideDelay, enabled, handleDismiss]);

	if (!enabled || !isVisible) return null;

	const customStyle =
		style === "custom" && customBackgroundColor
			? { backgroundColor: customBackgroundColor }
			: {};

	const renderContent = () => (
		<motion.div
			{...animations[position]}
			transition={{ type: "spring", damping: 25, stiffness: 300 }}
			className={cn(positionClasses[position], className)}
		>
			{/* Backdrop for center modals */}
			{position === "center" && showBackdrop && (
				<motion.div
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					className="absolute inset-0 bg-black/50 backdrop-blur-sm"
					onClick={dismissible ? handleDismiss : undefined}
				/>
			)}

			<div
				className={cn(
					"relative",
					position === "center" ? "max-w-md mx-auto" : "w-full",
				)}
			>
				{position === "center" ? (
					// Modal-style card for center position
					<Card className="shadow-lg">
						<CardBody className="p-6">
							<div className="flex items-start justify-between mb-4">
								{title && (
									<h3 className="text-lg font-semibold text-foreground">
										{title}
									</h3>
								)}
								{dismissible && (
									<Button
										isIconOnly
										variant="light"
										size="sm"
										onPress={handleDismiss}
										className="ml-2"
										aria-label="Close overlay"
									>
										<X className="h-4 w-4" />
									</Button>
								)}
							</div>
							<div className="mb-4">
								<RichText
									data={content}
									enableGutter={false}
									enableProse={false}
								/>
							</div>
							{button?.show && button.text && (
								<div className="flex justify-end">
									{button.url ? (
										<Button
											as={Link}
											href={button.url}
											variant={button.variant || "solid"}
											color="primary"
										>
											{button.text}
										</Button>
									) : (
										<Button variant={button.variant || "solid"} color="primary">
											{button.text}
										</Button>
									)}
								</div>
							)}
						</CardBody>
					</Card>
				) : (
					// Banner-style for other positions
					<div
						className={cn(
							"px-4 py-3 shadow-lg border-l-4",
							styleClasses[style],
							position === "top-right" && "rounded-lg shadow-xl",
						)}
						style={customStyle}
					>
						<div className="flex items-start justify-between">
							<div className="flex-1 min-w-0">
								{title && (
									<h3 className="text-sm font-semibold mb-1">{title}</h3>
								)}
								<div className="text-sm">
									<RichText
										data={content}
										enableGutter={false}
										enableProse={false}
									/>
								</div>
							</div>
							<div className="ml-4 flex items-center space-x-2 flex-shrink-0">
								{button?.show && button.text && (
									<div className="mr-2">
										{button.url ? (
											<Button
												as={Link}
												href={button.url}
												variant={button.variant || "bordered"}
												size="sm"
												className="text-inherit border-current hover:bg-current/10"
											>
												{button.text}
											</Button>
										) : (
											<Button
												variant={button.variant || "bordered"}
												size="sm"
												className="text-inherit border-current hover:bg-current/10"
											>
												{button.text}
											</Button>
										)}
									</div>
								)}
								{dismissible && (
									<Button
										isIconOnly
										variant="light"
										size="sm"
										onPress={handleDismiss}
										className="text-inherit hover:bg-current/10"
										aria-label="Close overlay"
									>
										<X className="h-4 w-4" />
									</Button>
								)}
							</div>
						</div>
					</div>
				)}
			</div>
		</motion.div>
	);

	return (
		<AnimatePresence mode="wait">
			{isVisible && renderContent()}
		</AnimatePresence>
	);
};
