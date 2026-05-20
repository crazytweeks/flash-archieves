import { Card, CardBody } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { RichText } from "@payloadcms/richtext-lexical/react";
import { CheckCircle } from "lucide-react";
import type React from "react";
import { CMSLink } from "@/components/Link";
import { Media } from "@/components/Media";
import type { ButtonLinkColor, ButtonLinkVariant } from "@/fields/button";
import type { CustomHeroBlockProps } from "@/payload-types";
import { cn } from "@/utils/ui";

export const CustomHeroComponent: React.FC<
	{
		disableInnerContainer?: boolean;
	} & CustomHeroBlockProps
> = (props) => {
	const {
		variant = "split",
		eyebrow,
		title,
		id,
		description,
		imageBadge,
		features,
		links,
		settings,
	} = props;

	const renderFeatures = () => {
		if (!features || features.length === 0) return null;

		return (
			<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
				{features.map((feature, featureIndex) => (
					<div
						key={feature.feature || `feature-${featureIndex}`}
						className="flex items-center gap-2"
					>
						<CheckCircle className="w-5 h-5 text-success" />
						<span>{feature.feature}</span>
					</div>
				))}
			</div>
		);
	};

	const renderLinks = (
		colorScheme: ButtonLinkColor = "primary" as const,
		buttonVariant: ButtonLinkVariant = "solid" as const,
	) => {
		if (!links || links.length === 0) return null;

		return (
			<div className="flex flex-col sm:flex-row gap-4">
				{links.map(({ link, id }, linkIndex) => (
					// <Button
					// 	key={link.link.url || `link-${linkIndex}`}
					// 	as={Link}
					// 	href={link.link.url || "#"}
					// 	color={linkIndex === 0 ? (colorScheme as "primary") : undefined}
					// 	variant={linkIndex === 0 ? buttonVariant : "bordered"}
					// 	size="lg"
					// 	className="font-semibold"
					// >
					// 	{link.link.label}
					// </Button>
					<CMSLink
						key={`hero-link-${id}-${link.label || linkIndex}`}
						{...link}
					/>
				))}
			</div>
		);
	};

	// Split Layout Variant
	if (variant === "split") {
		const isImageLeft = settings?.imagePosition === "left";

		return (
			<section className="relative overflow-hidden bg-gradient-to-br from-blue-600/10 to-purple-600/10">
				<div className="container mx-auto max-w-7xl px-6 py-20">
					<div
						className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center ${isImageLeft ? "lg:grid-flow-col-dense" : ""}`}
					>
						<div className={`space-y-8 ${isImageLeft ? "lg:col-start-2" : ""}`}>
							{eyebrow && (
								<Chip color="primary" variant="flat" size="lg">
									{eyebrow}
								</Chip>
							)}

							<div className="space-y-6">
								<div className="text-4xl lg:text-6xl font-bold leading-tight">
									<RichText data={title} />
								</div>

								{description && (
									<div className="text-xl leading-relaxed">
										<RichText data={description} />
									</div>
								)}
							</div>

							{renderLinks("primary")}
							{renderFeatures()}
						</div>

						{imageBadge?.image && (
							<div
								className={`relative ${isImageLeft ? "lg:col-start-1" : ""}`}
							>
								<Media
									resource={imageBadge.image}
									imgClassName={cn("w-full h-full object-cover", {
										"rounded-lg": imageBadge.imageRoundness === "lg",
										"rounded-md": imageBadge.imageRoundness === "md",
										"rounded-sm": imageBadge.imageRoundness === "sm",
									})}
								/>
							</div>
						)}
					</div>
				</div>
			</section>
		);
	}

	// Full Screen Variant
	if (variant === "fullscreen") {
		return (
			<section className="relative min-h-screen flex items-center justify-center overflow-hidden">
				{imageBadge?.image && (
					<>
						<div className="absolute inset-0 z-0">
							<Media
								resource={imageBadge.image}
								imgClassName={cn("w-full h-full object-cover", {
									"rounded-lg": imageBadge.imageRoundness === "lg",
									"rounded-md": imageBadge.imageRoundness === "md",
									"rounded-sm": imageBadge.imageRoundness === "sm",
								})}
							/>
						</div>
						{settings?.enableOverlay && (
							<div className="absolute inset-0 bg-black/50 z-10" />
						)}
					</>
				)}

				<div className="relative z-20 container mx-auto max-w-4xl px-6 text-center text-white">
					<div className="space-y-8">
						{eyebrow && (
							<Chip color="primary" variant="flat" size="lg">
								{eyebrow}
							</Chip>
						)}

						<div className="text-5xl lg:text-7xl font-bold leading-tight">
							<RichText data={title} />
						</div>

						{description && (
							<div className="text-xl lg:text-2xl leading-relaxed max-w-3xl mx-auto opacity-90">
								<RichText data={description} />
							</div>
						)}

						<div className="flex justify-center">{renderLinks("primary")}</div>

						{features && features.length > 0 && (
							<div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
								{features.map((feature, featureIndex) => (
									<div
										key={feature.feature || `feature-${featureIndex}`}
										className="flex items-center justify-center gap-2 text-white/90"
									>
										<CheckCircle className="w-5 h-5 text-success" />
										<span>{feature.feature}</span>
									</div>
								))}
							</div>
						)}
					</div>
				</div>
			</section>
		);
	}

	// Gradient Variant
	if (variant === "gradient") {
		return (
			<section className="relative overflow-hidden bg-gradient-to-br from-purple-600/10 to-pink-600/10">
				<div className="container mx-auto max-w-4xl px-6 py-32 text-center">
					<div className="space-y-8">
						{eyebrow && (
							<Chip color="secondary" variant="flat" size="lg">
								{eyebrow}
							</Chip>
						)}

						<div className="text-5xl lg:text-7xl font-bold leading-tight">
							<RichText data={title} />
						</div>

						{description && (
							<div className="text-xl lg:text-2xl text-foreground-600 leading-relaxed max-w-3xl mx-auto">
								<RichText data={description} />
							</div>
						)}

						<div className="flex justify-center">
							{renderLinks("secondary")}
						</div>

						{features && features.length > 0 && (
							<div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-2xl mx-auto">
								{features.map((feature, featureIndex) => (
									<div
										key={feature.feature || `feature-${featureIndex}`}
										className="flex items-center justify-center gap-2 text-foreground-600"
									>
										<CheckCircle className="w-5 h-5 text-success" />
										<span>{feature.feature}</span>
									</div>
								))}
							</div>
						)}
					</div>
				</div>
			</section>
		);
	}

	// Cards Variant
	if (variant === "cards") {
		return (
			<section className="relative overflow-hidden bg-gradient-to-br from-green-600/10 to-blue-600/10 py-20">
				<div className="container mx-auto max-w-6xl px-6">
					<div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
						<Card className="p-8 backdrop-blur-sm bg-white/90 dark:bg-gray-800/90">
							<CardBody className="space-y-6">
								{eyebrow && (
									<Chip color="success" variant="flat" size="lg">
										{eyebrow}
									</Chip>
								)}

								<div className="text-4xl lg:text-5xl font-bold leading-tight">
									<RichText data={title} />
								</div>

								{description && (
									<div className="text-lg text-foreground-600 leading-relaxed">
										<RichText data={description} />
									</div>
								)}

								{renderLinks("success")}
							</CardBody>
						</Card>

						<div className="space-y-6">
							{imageBadge?.image && (
								<Media
									resource={imageBadge.image}
									imgClassName={cn("w-full h-full object-cover", {
										"rounded-lg": imageBadge.imageRoundness === "lg",
										"rounded-md": imageBadge.imageRoundness === "md",
										"rounded-sm": imageBadge.imageRoundness === "sm",
									})}
								/>
							)}

							{features && features.length > 0 && (
								<Card className="p-6 backdrop-blur-sm bg-white/90 dark:bg-gray-800/90">
									<CardBody>
										<div className="grid grid-cols-1 gap-3">
											{features.map((feature, featureIndex) => (
												<div
													key={feature.feature || `feature-${featureIndex}`}
													className="flex items-center gap-3"
												>
													<CheckCircle className="w-5 h-5 text-success flex-shrink-0" />
													<span className="text-foreground-700">
														{feature.feature}
													</span>
												</div>
											))}
										</div>
									</CardBody>
								</Card>
							)}
						</div>
					</div>
				</div>
			</section>
		);
	}

	// Minimal Variant (default)
	return (
		<section className="relative overflow-hidden bg-background py-32">
			<div className="container mx-auto max-w-4xl px-6 text-center">
				<div className="space-y-12">
					{eyebrow && (
						<Chip color="primary" variant="flat" size="lg">
							{eyebrow}
						</Chip>
					)}

					<div className="text-4xl lg:text-6xl font-bold leading-tight">
						<RichText data={title} />
					</div>

					{description && (
						<div className="text-xl text-foreground-600 leading-relaxed max-w-2xl mx-auto">
							<RichText data={description} />
						</div>
					)}

					{features && features.length > 0 && (
						<div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-3xl mx-auto">
							{features.map((feature, featureIndex) => (
								<div
									key={feature.feature || `feature-${featureIndex}`}
									className="flex flex-col items-center gap-3 p-4"
								>
									<CheckCircle className="w-8 h-8 text-success" />
									<span className="text-foreground-700 font-medium">
										{feature.feature}
									</span>
								</div>
							))}
						</div>
					)}

					<div className="flex justify-center">
						{renderLinks("primary", "ghost")}
					</div>
				</div>
			</div>
		</section>
	);
};
