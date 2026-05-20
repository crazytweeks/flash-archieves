"use client";

import { Button } from "@heroui/button";
import { Chip } from "@heroui/chip";
import { Divider } from "@heroui/divider";
import Link from "next/link";
import type { FC } from "react";
import type { Tenant } from "@/payload-types";
import { extractObject } from "@/utils/extractObject";

interface SimpleFooterProps {
	footer: Tenant["footer"];
	siteName?: string;
}

export const SimpleFooter: FC<SimpleFooterProps> = ({
	footer,
	siteName = "Site",
}) => {
	const year = new Date().getFullYear();
	const bottomText =
		footer.bottomText ?? `© ${year} ${siteName}. All rights reserved.`;
	const replacedText = bottomText.replace(
		/{YEAR}|{year}|{Year}/g,
		year.toString(),
	);

	const processedColumns = extractObject(footer.columns);

	return (
		<footer className="border-t bg-background/95 backdrop-blur-lg supports-[backdrop-filter]:bg-background/80">
			<div className="mx-auto max-w-6xl px-6 py-12">
				{processedColumns && processedColumns.length > 0 && (
					<div className="grid gap-8 md:grid-cols-3 lg:grid-cols-4 mb-12">
						{processedColumns.map((column, index) => (
							<div key={column.title || index} className="space-y-4">
								{column.title && (
									<div className="flex items-center gap-2 mb-6">
										<Chip
											size="sm"
											variant="flat"
											color="primary"
											className="text-xs font-semibold uppercase tracking-wide"
										>
											{column.title}
										</Chip>
									</div>
								)}
								<nav className="space-y-3">
									{column.links?.map((link) =>
										link.links?.map(({ link, id }, linkIndex) => {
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
													key={id || `${linkIndex}-${link.label}`}
													href={href}
													target={
														link.newTab || external ? "_blank" : undefined
													}
													rel={external ? "noopener noreferrer" : undefined}
													className="text-sm text-foreground/70 hover:text-foreground transition-colors font-normal hover:underline"
												>
													{link.label}
												</Link>
											);
										}),
									)}
								</nav>
							</div>
						))}
					</div>
				)}

				<Divider className="mb-8" />

				<div className="flex flex-col md:flex-row items-center justify-between gap-4">
					<p className="text-sm text-foreground/60 text-center md:text-left">
						{replacedText}
					</p>

					<div className="flex items-center gap-2">
						<Chip size="sm" color="success" variant="dot" className="text-xs">
							All Systems Operational
						</Chip>
						{footer.showThemeToggle && (
							<Button variant="light" isIconOnly size="sm">
								🌙
							</Button>
						)}
					</div>
				</div>
			</div>
		</footer>
	);
};
