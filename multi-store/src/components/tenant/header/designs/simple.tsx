"use client";

import { Avatar } from "@heroui/avatar";
import { Button } from "@heroui/button";
import { Image } from "@heroui/image";
import Link from "next/link";
import type { FC } from "react";
import { CartTrigger } from "@/components/cart/CartTrigger";
import type { Tenant } from "@/payload-types";
import { extractObject } from "@/utils/extractObject";
import { getLogoUrl } from "../../utils/linkHelpers";

interface SimpleHeaderProps {
	header: Tenant["header"];
	siteName?: Tenant["siteName"];
	siteLogo?: Tenant["siteLogo"];
}

export const SimpleHeader: FC<SimpleHeaderProps> = ({
	header,
	siteName = "Site",
	siteLogo,
}) => {
	const nav = extractObject(header?.navItems);
	const navItems = nav?.flatMap((item) => item.links || []) || [];
	const logoUrl = getLogoUrl(siteLogo);

	return (
		<header className="w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
			<nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
				<div className="flex items-center gap-3">
					<Link href="/" className="flex items-center gap-2 group">
						{logoUrl ? (
							<Image
								src={logoUrl}
								alt={
									typeof siteLogo === "object" && siteLogo?.alt
										? siteLogo.alt
										: siteName
								}
								width={
									typeof siteLogo === "object" && siteLogo?.width
										? Math.min(siteLogo.width, 120) // Max width of 120px
										: 28
								}
								height={
									typeof siteLogo === "object" && siteLogo?.height
										? Math.min(siteLogo.height, 40) // Max height of 40px
										: 28
								}
								className="transition-all duration-300 group-hover:scale-110 max-w-[120px] max-h-[40px] object-contain"
							/>
						) : (
							<Avatar
								size="sm"
								name={siteName.charAt(0).toUpperCase()}
								className="bg-primary text-primary-foreground group-hover:scale-110 transition-transform"
							/>
						)}
						<span className="font-bold text-lg group-hover:text-primary transition-colors">
							{siteName}
						</span>
					</Link>
				</div>

				<div className="hidden md:flex items-center gap-6">
					{navItems?.map(({ link, id }, index) => {
						let href = "#";
						let external = false;

						switch (link.type) {
							case "custom":
								href = link.url || "#";
								external = href.startsWith("http") || href.startsWith("//");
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
								key={id || `nav-${index}`}
								href={href}
								target={link.newTab || external ? "_blank" : undefined}
								rel={external ? "noopener noreferrer" : undefined}
								className="font-medium text-foreground/80 hover:text-foreground transition-colors hover:underline"
							>
								{link.label}
							</Link>
						);
					})}
				</div>

				<div className="flex items-center gap-2">
					<CartTrigger variant="flat" size="sm" className="mr-1" />

					{header.showThemeSwitcher && (
						<Button variant="light" isIconOnly size="sm">
							<span className="text-lg">🌙</span>
						</Button>
					)}

					{/* Status indicator (optional) */}
					{/* <Chip
						size="sm"
						color="success"
						variant="dot"
						className="hidden lg:flex"
					>
						Online
					</Chip> */}

					{/* Mobile menu button */}
					<Button variant="light" isIconOnly size="sm" className="md:hidden">
						<svg
							className="w-5 h-5"
							fill="none"
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth="2"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path d="M4 6h16M4 12h16M4 18h16" />
						</svg>
					</Button>
				</div>
			</nav>
		</header>
	);
};
