"use client";

import { Avatar } from "@heroui/avatar";
import { Button } from "@heroui/button";
import { Image } from "@heroui/image";
import {
	Navbar,
	NavbarBrand,
	NavbarContent,
	NavbarItem,
	NavbarMenu,
	NavbarMenuItem,
	NavbarMenuToggle,
} from "@heroui/navbar";
import Link from "next/link";
import { type FC, useState } from "react";
import { CartTrigger } from "@/components/cart/CartTrigger";
import type { Tenant } from "@/payload-types";
import { getLogoUrl, processNavItems } from "../../utils/linkHelpers";

interface TWBlocksHeaderProps {
	header: Tenant["header"];
	siteName: string;
	siteLogo?: Tenant["siteLogo"];
}

export const TWBlocksHeader: FC<TWBlocksHeaderProps> = ({
	header,
	siteName = "Site",
	siteLogo,
}) => {
	const navItems = processNavItems(header?.navItems);
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const logoUrl = getLogoUrl(siteLogo);

	return (
		<Navbar
			isMenuOpen={isMenuOpen}
			onMenuOpenChange={setIsMenuOpen}
			className="z-40 fixed top-0 left-0 w-full bg-background shadow-sm"
			maxWidth="full"
		>
			{/* Desktop Navigation */}
			<NavbarContent className="hidden lg:flex basis-1/3" justify="start">
				{navItems.map((item, index) => (
					<NavbarItem key={item.id || `${item.href}-${index}`}>
						<Link
							href={item.href}
							target={item.newTab ? "_blank" : undefined}
							rel={item.external ? "noopener noreferrer" : undefined}
							className="font-medium text-foreground/80 hover:text-foreground transition-colors hover:underline px-2 py-1 rounded"
						>
							{item.label}
						</Link>
					</NavbarItem>
				))}
			</NavbarContent>

			{/* Logo/Brand */}
			<NavbarContent className="lg:basis-1/3" justify="center">
				<NavbarBrand>
					<Link href="/" className="flex items-center gap-2">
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
										? Math.min(siteLogo.width, 120)
										: 32
								}
								height={
									typeof siteLogo === "object" && siteLogo?.height
										? Math.min(siteLogo.height, 40)
										: 32
								}
								className="max-w-[120px] max-h-[40px] object-contain"
							/>
						) : (
							<Avatar
								size="sm"
								name={siteName.charAt(0).toUpperCase()}
								className="bg-primary text-primary-foreground"
							/>
						)}
						<span className="font-semibold text-inherit">{siteName}</span>
					</Link>
				</NavbarBrand>
			</NavbarContent>

			{/* Desktop Action Buttons */}
			<NavbarContent className="hidden lg:flex basis-1/3" justify="end">
				<NavbarItem>
					<CartTrigger variant="flat" size="sm" />
				</NavbarItem>

				<NavbarItem>
					<Button as={Link} href="/signin" variant="bordered" size="sm">
						Sign in
					</Button>
				</NavbarItem>
				{/* <NavbarItem>
					<Button as={Link} href="/signup" color="primary" size="sm">
						Get started
					</Button>
				</NavbarItem> */}
			</NavbarContent>

			{/* Mobile Menu Toggle */}
			<NavbarContent className="lg:hidden basis-1/5" justify="end">
				<CartTrigger variant="flat" size="sm" className="mr-2" />
				<NavbarMenuToggle />
			</NavbarContent>

			{/* Mobile Menu */}
			<NavbarMenu className="pt-6">
				{navItems.map((item, index) => (
					<NavbarMenuItem key={item.id || `mobile-${item.href}-${index}`}>
						<Link
							href={item.href}
							target={item.newTab ? "_blank" : undefined}
							rel={item.external ? "noopener noreferrer" : undefined}
							className="flex justify-between items-center text-large font-medium w-full py-2 px-1 hover:text-primary transition-colors"
						>
							{item.label}
						</Link>
					</NavbarMenuItem>
				))}

				{/* Mobile Action Buttons */}
				<NavbarMenuItem>
					<div className="flex flex-col gap-3 pt-4">
						<Button
							as={Link}
							href="/signin"
							variant="bordered"
							fullWidth
							onPress={() => setIsMenuOpen(false)}
						>
							Sign in
						</Button>
					</div>
				</NavbarMenuItem>
			</NavbarMenu>
		</Navbar>
	);
};
