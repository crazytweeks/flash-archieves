"use client";

import { Button } from "@heroui/button";
import { Divider } from "@heroui/divider";
import Link from "next/link";
import type { FC } from "react";
import type { Tenant } from "@/payload-types";
import { processNavItems } from "../../utils/linkHelpers";

interface MinimalHeaderProps {
	header: Tenant["header"];
	siteName?: Tenant["siteName"];
}

export const MinimalHeader: FC<MinimalHeaderProps> = ({
	header,
	siteName = "Site",
}) => {
	const navItems = processNavItems(header?.navItems);

	return (
		<header className="w-full bg-background/80 backdrop-blur-sm sticky top-0 z-50">
			<div className="max-w-6xl mx-auto px-6 py-4">
				<div className="flex items-center justify-between">
					<Link
						href="/"
						className="text-xl font-bold text-foreground hover:text-primary transition-colors group"
					>
						<span className="group-hover:scale-105 transition-transform inline-block">
							{siteName}
						</span>
					</Link>

					<nav className="hidden md:flex items-center gap-6">
						{navItems.map((item, index) => (
							<Link
								key={item.id || `${item.href}-${index}`}
								href={item.href}
								target={item.newTab ? "_blank" : undefined}
								rel={item.external ? "noopener noreferrer" : undefined}
								className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors hover:underline"
							>
								{item.label}
							</Link>
						))}

						{header.showThemeSwitcher && (
							<>
								<Divider orientation="vertical" className="mx-2 h-6" />
								<Button variant="light" isIconOnly size="sm">
									🌙
								</Button>
							</>
						)}
					</nav>

					{/* Mobile menu button */}
					<div className="md:hidden">
						<Button variant="light" isIconOnly size="sm">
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
				</div>
			</div>
			<Divider />
		</header>
	);
};
