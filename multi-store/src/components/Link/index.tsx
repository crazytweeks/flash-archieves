import { Button, type ButtonProps } from "@heroui/button";
import Link from "next/link";
import type React from "react";
import type { CTAProps, Page } from "@/payload-types";
import { cn } from "@/utils/ui";

type CTALink = NonNullable<CTAProps["links"]>[number]["link"];
type PageLink = NonNullable<Page["hero"]["links"]>[number]["link"];

type CMSLinkType = {
	// appearance?: ButtonProps["variant"] | null;
	// buttonColor?: ButtonProps["color"] | null;
	children?: React.ReactNode;
	// className?: string;
	// label?: string | null;
	// newTab?: boolean | null;
	// reference?: {
	// 	relationTo: "pages" | "posts";
	// 	value: Page | Post | string | number;
	// } | null;
	size?: ButtonProps["size"];
	// type?: "custom" | "reference" | null;
	// url?: string | null;
	// color?: LinkProps["color"];
	className?: string;
} & (PageLink | CTALink);

export const CMSLink: React.FC<CMSLinkType> = (props) => {
	const {
		type,
		appearance,
		children,
		className,
		label,
		newTab,
		color,
		reference,
		size: sizeFromProps,
		url,
		predefined,
	} = props;

	const href =
		type === "reference" &&
		typeof reference?.value === "object" &&
		reference.value.slug
			? `${reference?.relationTo !== "pages" ? `/${reference?.relationTo}` : ""}/${
					reference.value.slug
				}`
			: type === "predefined"
				? predefined
					? predefined
					: ""
				: url;

	if (!href) return null;

	const newTabProps = newTab
		? { rel: "noopener noreferrer", target: "_blank" }
		: {};

	return (
		<Link
			color={color || "default"}
			href={href || url || ""}
			className={cn(
				className,
				"hover:scale-105 hover:text-primary transition-all duration-300 ease-in-out",
			)}
			{...newTabProps}
		>
			{label && label}
			{children && children}
		</Link>
	);
};
