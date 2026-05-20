"use client";

import { Card, CardBody } from "@heroui/card";
import { Divider } from "@heroui/divider";
import Link from "next/link";
import type { FC } from "react";
import { Media } from "@/components/Media";
import type { Tenant } from "@/payload-types";
import { extractObject } from "@/utils/extractObject";
import { cn } from "@/utils/ui";

interface FullColumnsFooterProps {
	footer: Tenant["footer"];
}

export const FullColumnsFooter: FC<FullColumnsFooterProps> = ({ footer }) => {
	const year = new Date().getFullYear();
	const bottomText =
		footer.bottomText ?? `© ${year} Your Company. All rights reserved.`;
	const replacedText = bottomText.replace(
		/{YEAR}|{year}|{Year}/g,
		year.toString(),
	);

	const processedColumns = extractObject(footer.columns) ?? [];

	const getSocialIcon = (platform: string | null | undefined) => {
		const platformLower = platform?.toLowerCase();
		switch (platformLower) {
			case "facebook":
				return "📘";
			case "twitter":
			case "x":
				return "🐦";
			case "instagram":
				return "📷";
			case "linkedin":
				return "💼";
			case "youtube":
				return "📺";
			case "github":
				return "🐙";
			default:
				return platform?.charAt(0).toUpperCase() || "S";
		}
	};

	return (
		<footer className="bg-gradient-to-b from-secondary/50 to-secondary text-secondary-foreground">
			<div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
				<div className="grid lg:grid-cols-5 md:grid-cols-3 gap-8">
					{processedColumns?.map((column, index) => (
						<Card
							key={column?.title || `column-${index}`}
							className="bg-background/10 border-0 shadow-none backdrop-blur-sm"
						>
							<CardBody className="p-6">
								{column.title && (
									<h4 className="text-foreground font-bold mb-6 text-lg tracking-wide uppercase">
										{column.title}
									</h4>
								)}
								<nav className="space-y-3">
									{column.links?.map(({ links }) =>
										links?.map(({ link, id }, linkIndex) => {
											let href = "#";
											let external = false;

											switch (link.type) {
												case "custom":
													href = link.url || "#";
													external =
														href.startsWith("http") || href.startsWith("//");
													break;
												case "reference":
													if (
														link.reference &&
														typeof link.reference.value === "string"
													) {
														href = `/${link.reference.value}`;
													}
													break;
												case "predefined":
													href = link.predefined || "#";
													break;
												default:
													href = link.url || "#";
													break;
											}

											return (
												<Link
													key={id || `${index}-${linkIndex}`}
													href={href}
													target={
														link.newTab || external ? "_blank" : undefined
													}
													rel={external ? "noopener noreferrer" : undefined}
													className="block text-muted-foreground hover:text-foreground transition-all duration-300 hover:translate-x-1 text-sm hover:underline"
												>
													{link.label}
												</Link>
											);
										}),
									)}
								</nav>
							</CardBody>
						</Card>
					))}

					{/* Social Links Column */}
					{footer.socialLinks && footer.socialLinks.length > 0 && (
						<Card className="bg-background/10 border-0 shadow-none backdrop-blur-sm">
							<CardBody className="p-6">
								<h4 className="text-foreground font-bold mb-6 text-lg tracking-wide uppercase">
									Follow Us
								</h4>
								<div className="flex flex-wrap gap-3">
									{footer.socialLinks.map((social, index) => (
										<Link
											key={social.id || index}
											href={social.url ?? "#"}
											className={cn(
												"flex items-center justify-center w-12 h-12 rounded-full border-2",
												"hover:bg-primary hover:border-primary hover:text-primary-foreground",
												"transition-all duration-300 hover:scale-110",
												"bg-background/20 text-foreground",
											)}
											target="_blank"
											rel="noopener noreferrer"
										>
											{social.icon && typeof social.icon === "object" ? (
												<Media
													resource={social.icon}
													size="24px"
													className="w-6 h-6 object-contain"
												/>
											) : (
												<span className="text-lg">
													{getSocialIcon(social.platform)}
												</span>
											)}
											<span className="sr-only">{social.platform}</span>
										</Link>
									))}
								</div>
							</CardBody>
						</Card>
					)}
				</div>

				<Divider className="my-12 bg-foreground/20" />

				<div className="text-center">
					<p className="text-muted-foreground text-sm">{replacedText}</p>
				</div>
			</div>
		</footer>
	);
};
