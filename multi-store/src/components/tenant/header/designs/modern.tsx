"use client";

import { Button } from "@heroui/button";
import {
	Navbar,
	NavbarBrand,
	NavbarContent,
	NavbarItem,
	NavbarMenu,
	NavbarMenuItem,
} from "@heroui/navbar";
import Image from "next/image";
import Link from "next/link";
import { type FC, useState } from "react";
import { CartTrigger } from "@/components/cart/CartTrigger";
import type { Tenant } from "@/payload-types";
import { cn } from "@/utils/ui";
import { getLogoUrl, processNavItems } from "../../utils/linkHelpers";

interface ModernHeaderProps {
	header: Tenant["header"];
	siteName?: Tenant["siteName"];
	siteLogo?: Tenant["siteLogo"];
	accountComponent?: React.ReactNode;
}

const NavToggle: FC<{ handleMenuToggle: () => void; "aria-label": string }> = ({
	handleMenuToggle,
	"aria-label": ariaLabel,
}) => (
	<Button
		variant="light"
		isIconOnly
		onPress={handleMenuToggle}
		aria-label={ariaLabel}
	>
		<svg
			className="w-6 h-6"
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
);

export const ModernHeader: FC<ModernHeaderProps> = ({
	header,
	siteName = "Site",
	siteLogo,
	accountComponent,
}) => {
	const navItems = processNavItems(header?.navItems);
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const logoUrl = getLogoUrl(siteLogo);

	const handleMenuToggle = () => {
		setIsMenuOpen((prev) => !prev);
	};

	return (
		<Navbar
			isBlurred={header.isBlurred ?? true}
			isBordered={header.isBordered ?? true}
			isMenuOpen={isMenuOpen}
			className="transition-colors duration-300"
			shouldHideOnScroll={header.shouldHideOnScroll ?? false}
			maxWidth={header.maxWidth ?? "full"}
			position={
				header.position === "static"
					? "static"
					: header.position === "sticky"
						? "static"
						: undefined
			}
		>
			<NavbarContent className="basis-1/5 sm:basis-full" justify="start">
				{(header?.showLogo && logoUrl) ||
				(header?.showSiteTitle && siteName) ? (
					<NavbarBrand className="gap-3 max-w-fit">
						<div className={cn("flex items-center gap-2", "text-inherit")}>
							{header?.showLogo && logoUrl && (
								<Link
									href="/"
									className="flex items-center gap-2 transition-transform duration-300 hover:scale-95"
								>
									<Image
										src={logoUrl}
										alt={
											typeof siteLogo === "object" && siteLogo?.alt
												? siteLogo.alt
												: siteName
										}
										width={
											typeof siteLogo === "object" && siteLogo?.width
												? Math.min(siteLogo.width, 120)
												: 28
										}
										height={
											typeof siteLogo === "object" && siteLogo?.height
												? Math.min(siteLogo.height, 40)
												: 28
										}
										className="transition-all duration-300 hover:scale-95 max-w-[120px] max-h-[40px] object-contain"
									/>
								</Link>
							)}

							{header?.showSiteTitle && siteName && (
								<span className="pl-2 text-xl font-bold text-inherit">
									<Link href="/">{siteName}</Link>
								</span>
							)}
						</div>
					</NavbarBrand>
				) : null}

				<ul className="justify-start hidden gap-4 md:flex">
					{typeof header?.navItems === "object"
						? header?.navItems?.map(({ links }) =>
								links?.map(({ link: item, id }) => {
									let href = "#";
									let external = false;

									switch (item.type) {
										case "custom":
											href = item.url || "#";
											external =
												href.startsWith("http") || href.startsWith("//");
											break;
										case "reference":
											if (
												item.reference &&
												typeof item.reference.value === "string"
											) {
												href = `/${item.reference.value}`;
											}
											break;
										case "predefined":
											href = item.predefined || "#";
											break;
										default:
											href = item.url || "#";
											break;
									}

									return (
										<NavbarItem key={id}>
											<Link
												href={href}
												target={item.newTab || external ? "_blank" : undefined}
												rel={external ? "noopener noreferrer" : undefined}
												className={cn(
													"text-foreground/80 hover:text-foreground transition-colors",
													"data-[active=true]:text-primary data-[active=true]:font-medium",
													"font-medium hover:underline",
												)}
											>
												{item.label}
											</Link>
										</NavbarItem>
									);
								}),
							)
						: null}
				</ul>
			</NavbarContent>

			<NavbarContent
				className="hidden sm:flex basis-1/5 md:basis-full"
				justify="end"
			>
				{/* Cart Trigger */}
				<NavbarItem className="flex">
					<CartTrigger variant="flat" size="md" />
				</NavbarItem>

				{header.showThemeSwitcher && (
					<NavbarItem className="hidden md:flex">
						<Button variant="light" isIconOnly>
							🌙
						</Button>
					</NavbarItem>
				)}
				<NavbarItem className="flex pl-4 lg:hidden">
					<NavToggle
						handleMenuToggle={handleMenuToggle}
						aria-label="Toggle Sidebar"
					/>
				</NavbarItem>
			</NavbarContent>

			<NavbarContent className="pl-4 sm:hidden basis-1" justify="end">
				<div className="flex items-center gap-4">
					{/* Cart Trigger for Mobile */}
					<CartTrigger variant="flat" size="sm" />

					{header.showThemeSwitcher && (
						<Button variant="light" isIconOnly>
							🌙
						</Button>
					)}
					<NavToggle
						handleMenuToggle={handleMenuToggle}
						aria-label="Toggle Sidebar"
					/>
				</div>
			</NavbarContent>

			<NavbarMenu className="flex flex-col py-4 justify-between w-full m-auto overflow-hidden lg:hidden">
				<div className="w-full mt-16">
					<div className="flex flex-col gap-2 mx-4 mt-2">
						{navItems.map((item, index) => (
							<NavbarMenuItem key={item.id || `${item.href}-${index}`}>
								<Link
									href={item.href}
									target={item.newTab ? "_blank" : undefined}
									rel={item.external ? "noopener noreferrer" : undefined}
									className="text-foreground/80 hover:text-foreground transition-colors"
								>
									{item.label}
								</Link>
							</NavbarMenuItem>
						))}
					</div>
				</div>
			</NavbarMenu>

			{accountComponent && accountComponent}
		</Navbar>
	);
};
