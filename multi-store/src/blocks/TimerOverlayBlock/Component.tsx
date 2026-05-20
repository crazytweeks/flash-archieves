"use client";

import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { TimerOverlayBlockProps } from "@/payload-types";
import { cn } from "@/utils/ui";

interface TimerOverlayComponentProps extends TimerOverlayBlockProps {
	className?: string;
	onDismiss?: () => void;
}

interface TimeLeft {
	days: number;
	hours: number;
	minutes: number;
	seconds: number;
}

const timerPositionClasses = {
	"top-left": "fixed top-4 left-4 z-50",
	"top-right": "fixed top-4 right-4 z-50",
	"top-center": "fixed top-4 left-1/2 transform -translate-x-1/2 z-50",
	"bottom-left": "fixed bottom-4 left-4 z-50",
	"bottom-right": "fixed bottom-4 right-4 z-50",
	"bottom-center": "fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50",
	center:
		"fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50",
};

const timerAnimations = {
	"top-left": {
		initial: { x: -400, y: -20, opacity: 0 },
		animate: { x: 0, y: 0, opacity: 1 },
		exit: { x: -400, y: -20, opacity: 0 },
	},
	"top-right": {
		initial: { x: 400, y: -20, opacity: 0 },
		animate: { x: 0, y: 0, opacity: 1 },
		exit: { x: 400, y: -20, opacity: 0 },
	},
	"top-center": {
		initial: { y: -100, opacity: 0 },
		animate: { y: 0, opacity: 1 },
		exit: { y: -100, opacity: 0 },
	},
	"bottom-left": {
		initial: { x: -400, y: 20, opacity: 0 },
		animate: { x: 0, y: 0, opacity: 1 },
		exit: { x: -400, y: 20, opacity: 0 },
	},
	"bottom-right": {
		initial: { x: 400, y: 20, opacity: 0 },
		animate: { x: 0, y: 0, opacity: 1 },
		exit: { x: 400, y: 20, opacity: 0 },
	},
	"bottom-center": {
		initial: { y: 100, opacity: 0 },
		animate: { y: 0, opacity: 1 },
		exit: { y: 100, opacity: 0 },
	},
	center: {
		initial: { scale: 0.8, opacity: 0 },
		animate: { scale: 1, opacity: 1 },
		exit: { scale: 0.8, opacity: 0 },
	},
};

export const TimerOverlayComponent: React.FC<TimerOverlayComponentProps> = ({
	title,
	message,
	endDateTime,
	position = "top-right",
	size = "medium",
	style = {
		backgroundColor: "#ffffff",
		textColor: "#000000",
		borderColor: "#e2e8f0",
		borderRadius: "rounded",
	},
	behavior = {
		dismissible: true,
		autoHide: false,
		hideAfter: 0,
	},
	actionButton,
	enabled = true,
	className,
	onDismiss,
}) => {
	const [isVisible, setIsVisible] = useState(enabled);
	const [timeLeft, setTimeLeft] = useState<TimeLeft>({
		days: 0,
		hours: 0,
		minutes: 0,
		seconds: 0,
	});
	const [isExpired, setIsExpired] = useState(false);

	const calculateTimeLeft = useCallback((): TimeLeft => {
		if (!endDateTime) {
			return { days: 0, hours: 0, minutes: 0, seconds: 0 };
		}

		const targetTime = new Date(endDateTime).getTime();
		const now = Date.now();
		const difference = targetTime - now;

		if (difference > 0) {
			return {
				days: Math.floor(difference / (1000 * 60 * 60 * 24)),
				hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
				minutes: Math.floor((difference / 1000 / 60) % 60),
				seconds: Math.floor((difference / 1000) % 60),
			};
		}

		return { days: 0, hours: 0, minutes: 0, seconds: 0 };
	}, [endDateTime]);

	const handleDismiss = useCallback(() => {
		setIsVisible(false);
		onDismiss?.();
	}, [onDismiss]);

	useEffect(() => {
		if (!endDateTime) return;

		const timer = setInterval(() => {
			const newTimeLeft = calculateTimeLeft();
			setTimeLeft(newTimeLeft);

			const expired =
				newTimeLeft.days === 0 &&
				newTimeLeft.hours === 0 &&
				newTimeLeft.minutes === 0 &&
				newTimeLeft.seconds === 0;

			if (expired && !isExpired) {
				setIsExpired(true);
				if (behavior.autoHide) {
					handleDismiss();
				}
			}
		}, 1000);

		// Initialize
		const initialTimeLeft = calculateTimeLeft();
		setTimeLeft(initialTimeLeft);

		return () => clearInterval(timer);
	}, [
		calculateTimeLeft,
		behavior.autoHide,
		isExpired,
		handleDismiss,
		endDateTime,
	]);

	useEffect(() => {
		if (behavior.autoHide && behavior.hideAfter && behavior.hideAfter > 0) {
			const hideTimer = setTimeout(() => {
				handleDismiss();
			}, behavior.hideAfter * 1000);

			return () => clearTimeout(hideTimer);
		}
	}, [behavior.autoHide, behavior.hideAfter, handleDismiss]);

	if (!isVisible || !enabled) return null;

	const formatTime = (time: number): string => {
		return time.toString().padStart(2, "0");
	};

	const sizeClass =
		size === "small" ? "max-w-sm" : size === "large" ? "max-w-lg" : "max-w-md";
	const borderClass =
		style.borderRadius === "none"
			? "rounded-none"
			: style.borderRadius === "sm"
				? "rounded-sm"
				: style.borderRadius === "lg"
					? "rounded-lg"
					: style.borderRadius === "full"
						? "rounded-full"
						: "rounded-md";

	return (
		<AnimatePresence>
			<motion.div
				{...timerAnimations[position]}
				className={cn(timerPositionClasses[position], className)}
			>
				<Card
					className={cn("border shadow-lg", borderClass, sizeClass)}
					style={{
						backgroundColor: style.backgroundColor || "#ffffff",
						borderColor: style.borderColor || "#e5e5e5",
						color: style.textColor || "#000000",
					}}
				>
					<CardBody className="p-6">
						{behavior.dismissible && (
							<Button
								isIconOnly
								size="sm"
								variant="light"
								className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
								onPress={handleDismiss}
							>
								<X size={16} />
							</Button>
						)}

						<div className="flex items-center gap-3 mb-4">
							<div
								className="p-2 rounded-full"
								style={{
									backgroundColor: style.backgroundColor || "#ffffff",
									color: style.textColor || "#000000",
								}}
							>
								<Clock size={20} />
							</div>
							{title && (
								<h3
									className="text-lg font-semibold"
									style={{ color: style.textColor || "#000000" }}
								>
									{title}
								</h3>
							)}
						</div>

						{!isExpired ? (
							<>
								{message && (
									<p
										className="text-sm mb-4"
										style={{ color: style.textColor || "#000000" }}
									>
										{message}
									</p>
								)}

								<div className="flex justify-center gap-2 mb-6">
									{timeLeft.days > 0 && (
										<div className="text-center">
											<div
												className="text-2xl font-bold"
												style={{ color: style.textColor || "#000000" }}
											>
												{formatTime(timeLeft.days)}
											</div>
											<div
												className="text-xs opacity-70"
												style={{ color: style.textColor || "#000000" }}
											>
												Days
											</div>
										</div>
									)}
									<div className="text-center">
										<div
											className="text-2xl font-bold"
											style={{ color: style.textColor || "#000000" }}
										>
											{formatTime(timeLeft.hours)}
										</div>
										<div
											className="text-xs opacity-70"
											style={{ color: style.textColor || "#000000" }}
										>
											Hours
										</div>
									</div>
									<div
										className="text-2xl font-bold self-center"
										style={{ color: style.textColor || "#000000" }}
									>
										:
									</div>
									<div className="text-center">
										<div
											className="text-2xl font-bold"
											style={{ color: style.textColor || "#000000" }}
										>
											{formatTime(timeLeft.minutes)}
										</div>
										<div
											className="text-xs opacity-70"
											style={{ color: style.textColor || "#000000" }}
										>
											Min
										</div>
									</div>
									<div
										className="text-2xl font-bold self-center"
										style={{ color: style.textColor || "#000000" }}
									>
										:
									</div>
									<div className="text-center">
										<div
											className="text-2xl font-bold"
											style={{ color: style.textColor || "#000000" }}
										>
											{formatTime(timeLeft.seconds)}
										</div>
										<div
											className="text-xs opacity-70"
											style={{ color: style.textColor || "#000000" }}
										>
											Sec
										</div>
									</div>
								</div>
							</>
						) : (
							<div className="text-center mb-4">
								<div
									className="text-lg font-bold mb-2"
									style={{ color: style.textColor || "#000000" }}
								>
									Time's Up!
								</div>
							</div>
						)}

						{actionButton?.text && (
							<div className="flex justify-center">
								{actionButton.url ? (
									<Button
										as={Link}
										href={actionButton.url}
										variant={
											actionButton.style === "outline" ? "bordered" : "solid"
										}
										color={
											actionButton.style === "solid" ? "primary" : "default"
										}
										className="font-medium"
									>
										{actionButton.text}
									</Button>
								) : (
									<Button
										variant={
											actionButton.style === "outline" ? "bordered" : "solid"
										}
										color={
											actionButton.style === "solid" ? "primary" : "default"
										}
										className="font-medium"
									>
										{actionButton.text}
									</Button>
								)}
							</div>
						)}
					</CardBody>
				</Card>
			</motion.div>
		</AnimatePresence>
	);
};
