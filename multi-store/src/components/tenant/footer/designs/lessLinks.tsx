"use client";

import { Button } from "@heroui/button";
import Link from "next/link";
import type { FC } from "react";
import { CMSLink } from "@/components/Link";
import { Media } from "@/components/Media";
import type { Tenant } from "@/payload-types";
import { extractObject } from "@/utils/extractObject";
import { cn } from "@/utils/ui";

interface LessLinksFooterProps {
	footer: Tenant["footer"];
	siteName?: Tenant["siteName"];
}

const SocialLinks: FC<{
	socials: NonNullable<Tenant["footer"]["socialLinks"]>;
}> = ({ socials }) => {
	if (!socials || socials.length < 1) return null;

	const getSocialIcon = (platform: string | null | undefined) => {
		const platformLower = platform?.toLowerCase();
		if (!platformLower) return "S";

		return platformLower.charAt(0).toUpperCase();
	};

	return (
		<div className="flex flex-col">
			<h3 className="mb-6 text-lg font-semibold">Follow Us</h3>
			<div className="flex flex-wrap items-center gap-3">
				{socials.map((social, index) => (
					<Link
						key={social.id || index}
						className={cn(
							"flex items-center justify-center w-10 h-10 rounded-full border-2",
							"hover:bg-primary hover:text-primary-foreground hover:border-primary",
							"transition-all duration-300 hover:scale-110",
							"bg-background/50 backdrop-blur-sm text-foreground hover:text-primary-foreground",
						)}
						href={social.url ?? "#"}
						target="_blank"
						rel="noopener noreferrer"
					>
						{social.icon && typeof social.icon === "object" ? (
							<Media
								resource={social.icon}
								size="20px"
								className="w-5 h-5 object-contain"
							/>
						) : (
							<span className="text-lg transition-transform duration-300 hover:rotate-12">
								{getSocialIcon(social.platform)}
							</span>
						)}
						<span className="sr-only">{social.platform}</span>
					</Link>
				))}
			</div>
		</div>
	);
};

const ContactComponent: FC<{
	contactInfo: NonNullable<Tenant["footer"]["contactInfo"]>;
}> = ({ contactInfo }) => {
	return (
		<div>
			<h3 className="mb-4 text-lg font-semibold">Contact Us</h3>
			<address className="space-y-1 text-sm not-italic">
				{contactInfo.address && (
					<Link
						target="_blank"
						href={contactInfo.addressLink ?? "#"}
						className="block transition-colors hover:text-primary hover:underline"
					>
						{contactInfo.address}
					</Link>
				)}
				{contactInfo.phone && (
					<Link
						href={`tel:${contactInfo.phone}`}
						className="block transition-colors hover:text-primary hover:underline"
					>
						Phone: {contactInfo.phone}
					</Link>
				)}
				{contactInfo.email && (
					<Link
						href={`mailto:${contactInfo.email}`}
						className="block transition-colors hover:text-primary hover:underline"
					>
						Email: {contactInfo.email}
					</Link>
				)}
			</address>
		</div>
	);
};

const FooterBottomComponent: FC<{
	bottomText?: string | null;
	bottomLinks?: NonNullable<Tenant["footer"]["bottomLinks"]> | undefined;
}> = ({ bottomText, bottomLinks }) => {
	const text = bottomText ?? "© 2024 Your Company. All rights reserved.";
	const year = new Date().getFullYear();
	const replaceTexts = ["{YEAR}", "{year}", "{Year}"];
	const replacedText = replaceTexts.reduce((acc, curr) => {
		return acc.replace(curr, year.toString());
	}, text);

	return (
		<div className="flex flex-col items-center justify-between gap-4 pt-8 mt-12 text-center border-t md:flex-row">
			<p className="text-sm text-muted-foreground">{replacedText}</p>
			{bottomLinks && bottomLinks.length > 0 && (
				<nav className="flex gap-4 text-sm">
					{bottomLinks.map((linkGroup, index) =>
						linkGroup.links?.map((linkItem, linkIndex) => {
							const { link } = linkItem;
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
								// <Link
								// 	key={linkItem.id || `${index}-${linkIndex}`}
								// 	href={href}
								// 	target={link.newTab || external ? "_blank" : undefined}
								// 	rel={external ? "noopener noreferrer" : undefined}
								// 	className="text-muted-foreground hover:text-foreground transition-colors"
								// >
								// 	{link.label}
								// </Link>

								<CMSLink key={`cta-footer-${link.label}`} size="lg" {...link} />
							);
						}),
					)}
				</nav>
			)}
		</div>
	);
};

const NavigationLinks: FC<{
	columns: Tenant["footer"]["columns"];
}> = ({ columns }) => {
	if (!columns || columns.length === 0) return null;

	return (
		<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
			{columns.map((column, i) => {
				return (
					<div key={column.title || `column-${i}`} className="flex flex-col">
						{column.title && (
							<h3 className="mb-4 text-lg font-semibold">{column.title}</h3>
						)}
						<nav className="flex flex-col space-y-2">
							{column.links?.map(({ links }) =>
								links?.map(({ link, id }) => (
									<CMSLink {...link} key={id || `${i}-${link.label}`} />
								)),
							)}
						</nav>
					</div>
				);
			})}
		</div>
	);
};

export const LessLinksFooter: FC<LessLinksFooterProps> = ({ footer }) => {
	const footerColumns = extractObject(footer.columns) ?? [];

	return (
		<footer className="relative transition-colors duration-300 border-t bg-background text-foreground">
			<div className="container px-4 py-12 mx-auto md:px-6 lg:px-8">
				<div className="grid gap-8 lg:gap-12">
					{/* Navigation Links */}
					{footerColumns.length > 0 && (
						<div className="mb-8">
							<NavigationLinks columns={footerColumns} />
						</div>
					)}

					{/* Contact and Social Section */}
					<div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
						{footer.contactInfo && (
							<ContactComponent contactInfo={footer.contactInfo} />
						)}

						{footer.socialLinks && footer.socialLinks.length > 0 && (
							<div className="mb-6">
								<SocialLinks socials={footer.socialLinks} />
							</div>
						)}

						{footer.showThemeToggle && (
							<div className="flex items-start">
								<div className="flex flex-col">
									<h3 className="mb-4 text-lg font-semibold">Theme</h3>
									<Button variant="light" isIconOnly className="self-start">
										🌙
									</Button>
								</div>
							</div>
						)}
					</div>
				</div>

				<FooterBottomComponent
					bottomText={footer.bottomText}
					bottomLinks={footer.bottomLinks || undefined}
				/>
			</div>
		</footer>
	);
};
