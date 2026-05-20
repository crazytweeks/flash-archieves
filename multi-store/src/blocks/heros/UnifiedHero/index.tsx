import { Card, CardBody } from "@heroui/card";
import type React from "react";
import { CMSLink } from "@/components/Link";
import { Media } from "@/components/Media";
import RichText from "@/components/RichText";
import { cn } from "@/lib/utils";
import type { Page } from "@/payload-types";

export const UnifiedHero: React.FC<Page["hero"]> = ({
	links,
	media,
	richText,
	layout = "overlay",
	settings,
}) => {
	const contentAlignment = settings?.contentAlignment || "left";
	const verticalAlignment = settings?.verticalAlignment || "center";
	const enableOverlay = settings?.enableOverlay !== false;
	const height = settings?.height || "medium";

	// Height mapping
	const heightClasses = {
		small: "min-h-[50vh]",
		medium: "min-h-[70vh]",
		large: "min-h-[90vh]",
		full: "min-h-screen",
	};

	// Alignment classes for horizontal alignment (text only)
	const alignmentClasses = {
		left: "text-left",
		center: "text-center",
		right: "text-right",
		justify: "text-justify",
	};

	// Vertical alignment classes for flexbox positioning
	const verticalAlignmentClasses = {
		top: "justify-start items-start",
		center: "justify-center items-center",
		bottom: "justify-end items-end",
	};

	// Render content block
	const renderContent = (className?: string) => (
		<div
			className={cn(
				"space-y-6 md:space-y-8",
				// Apply text alignment to the container, not the RichText
				alignmentClasses[contentAlignment],
				className,
			)}
		>
			{richText && (
				<div className="space-y-4 md:space-y-6  rounded-lg">
					<RichText
						// className={cn(
						// 	// Keep original prose styling intact
						// 	"max-w-none prose prose-lg md:prose-xl lg:prose-2xl",
						// 	// Only apply color changes for overlay layout readability
						// 	layout === "overlay" &&
						// 		"prose-invert text-white [&_*]:text-white",
						// 	// Remove default prose margins for better control
						// 	"[&>*:first-child]:mt-0 [&>*:last-child]:mb-0",
						// )}
						data={richText}
						enableGutter={false}
					/>
				</div>
			)}

			{/* Action Buttons */}
			{Array.isArray(links) && links.length > 0 && (
				<div
					className={cn(
						"flex gap-3 md:gap-4 flex-wrap pt-2 md:pt-4",
						// Inherit text alignment from parent container
						contentAlignment === "center" && "justify-center",
						contentAlignment === "right" && "justify-end",
						contentAlignment === "justify" && "justify-between",
					)}
				>
					{links.map(({ link, id }, i) => {
						const isPrimary = i === 0;

						return (
							<CMSLink
								key={id ?? i}
								size="lg"
								appearance={isPrimary ? "bordered" : link.appearance}
								color={isPrimary ? "primary" : "secondary"}
								url={link.url}
								label={link.label}
								newTab={link.newTab}
								reference={link.reference}
								type={link.type}
								className={cn(
									// Only add overlay-specific styling for bordered buttons
								)}
							/>
						);
					})}
				</div>
			)}
		</div>
	);

	// Render media block
	const renderMedia = (className?: string) =>
		media &&
		typeof media === "object" && (
			<div className={cn("relative", className)}>
				{layout !== "overlay" && (
					<>
						{/* Decorative Elements for split/stacked layouts */}
						<div className="absolute -top-4 -left-4 w-24 h-24 bg-primary/10 rounded-2xl blur-xl" />
						<div className="absolute -bottom-4 -right-4 w-32 h-32 bg-secondary/10 rounded-2xl blur-xl" />
					</>
				)}

				<Card
					className={cn(
						"relative overflow-hidden",
						layout === "overlay"
							? "border-0 shadow-none"
							: "shadow-2xl border border-divider/50",
					)}
				>
					<CardBody className="p-0">
						<Media
							className="w-full h-full"
							imgClassName={cn(
								"object-cover w-full",
								layout === "overlay"
									? `${heightClasses[height]} object-center`
									: "h-full aspect-[4/3] lg:aspect-[3/4]",
							)}
							priority={true}
							loading="eager"
							resource={media}
						/>
					</CardBody>
				</Card>

				{/* Media Caption for non-overlay layouts */}
				{/* {media?.caption && layout !== "overlay" && (
					<div className="mt-4 text-center">
						<RichText
							data={media.caption}
							enableGutter={false}
							className="text-sm text-foreground/60 italic"
						/>
					</div>
				)} */}
			</div>
		);

	// Layout: Overlay (content over image)
	if (layout === "overlay") {
		return (
			<section
				className={cn("relative overflow-hidden", heightClasses[height])}
			>
				{/* Background Image */}
				{renderMedia("absolute inset-0")}

				{/* Overlay */}
				{enableOverlay && <div className="absolute inset-0 bg-black/50" />}

				{/* Content */}
				<div className="relative z-10 h-full">
					<div className="container mx-auto px-4 h-full">
						<div
							className={cn(
								"h-full flex flex-col",
								verticalAlignmentClasses[verticalAlignment],
							)}
						>
							<div
								className={cn(
									// Responsive width based on alignment - no text alignment here
									contentAlignment === "center" && "mx-auto max-w-4xl w-full",
									contentAlignment === "left" && "max-w-3xl w-full",
									contentAlignment === "right" && "max-w-3xl w-full ml-auto",
									contentAlignment === "justify" && "max-w-5xl w-full",
								)}
							>
								{renderContent()}
							</div>
						</div>
					</div>
				</div>

				{/* Bottom Gradient */}
				<div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/30 to-transparent" />
			</section>
		);
	}

	// Layout: Split (content beside image)
	if (layout === "split") {
		return (
			<section className="relative py-16 md:py-24 lg:py-32 overflow-hidden">
				{/* Background Pattern */}
				<div className="absolute inset-0 bg-gradient-to-br from-background via-background to-content1/50" />

				<div className="container relative z-10">
					<div
						className={cn(
							"grid lg:grid-cols-2 gap-12 lg:gap-16",
							// Apply vertical alignment to the grid container
							verticalAlignmentClasses[verticalAlignment],
						)}
					>
						{/* Content Column */}
						<div
							className={cn(
								"space-y-8",
								contentAlignment === "right" && "lg:order-2",
							)}
						>
							{renderContent()}
						</div>

						{/* Media Column */}
						<div
							className={cn(
								"relative",
								contentAlignment === "right" && "lg:order-1",
							)}
						>
							{renderMedia()}
						</div>
					</div>
				</div>
			</section>
		);
	}

	// Layout: Stacked (image on top, content below)
	if (layout === "stacked") {
		return (
			<section className="relative overflow-hidden">
				{/* Media Section */}
				<div className="relative">{renderMedia("w-full")}</div>

				{/* Content Section */}
				<div
					className={cn(
						"py-16 md:py-24 flex",
						verticalAlignmentClasses[verticalAlignment],
					)}
				>
					<div className="container w-full">
						<div
							className={cn(
								"max-w-4xl",
								contentAlignment === "center" && "mx-auto",
								contentAlignment === "right" && "ml-auto",
							)}
						>
							{renderContent()}
						</div>
					</div>
				</div>
			</section>
		);
	}

	// Layout: Centered (centered content with optional background)
	if (layout === "centered") {
		return (
			<section
				className={cn("relative overflow-hidden", heightClasses[height])}
			>
				{/* Background Image (if provided) */}
				{media && typeof media === "object" && (
					<>
						{renderMedia("absolute inset-0")}
						{enableOverlay && <div className="absolute inset-0 bg-black/60" />}
					</>
				)}

				{/* Background Pattern (if no image) */}
				{(!media || typeof media !== "object") && (
					<div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-secondary/5" />
				)}

				{/* Content */}
				<div className="relative z-10 h-full">
					<div
						className={cn(
							"container h-full flex",
							verticalAlignmentClasses[verticalAlignment],
						)}
					>
						<div
							className={cn(
								"max-w-4xl w-full",
								contentAlignment === "center" && "mx-auto",
								contentAlignment === "right" && "ml-auto",
							)}
						>
							{renderContent()}
						</div>
					</div>
				</div>
			</section>
		);
	}

	return null;
};
