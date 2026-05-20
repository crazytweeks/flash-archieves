import type { Tenant } from "@/payload-types";

// Helper type for processed navigation links
export interface ProcessedNavLink {
	id: string;
	label: string;
	href: string;
	external: boolean;
	newTab: boolean;
}

// Helper function to process navigation items from tenant header structure
export const processNavItems = (
	navItems: Tenant["header"]["navItems"],
): ProcessedNavLink[] => {
	if (!navItems) return [];

	return navItems.flatMap((navGroup) => {
		if (!navGroup.links) return [];

		return navGroup.links.map((linkItem) => {
			const { link } = linkItem;
			let href = "#";
			let external = false;

			// Process different link types
			switch (link.type) {
				case "custom":
					href = link.url || "#";
					external = href.startsWith("http") || href.startsWith("//");
					break;
				case "reference":
					// For page references, construct the URL
					if (link.reference && typeof link.reference.value === "string") {
						href = `/${link.reference.value}`;
					} else if (
						link.reference &&
						typeof link.reference.value === "object"
					) {
						// Use slug if available, fallback to id for URLs
						href = `/${link.reference.value.slug || link.reference.value.id}`;
					}
					break;
				case "predefined":
					href = link.predefined || "#";
					break;
				default:
					href = link.url || "#";
					break;
			}

			return {
				id: linkItem.id || `${href}-${Math.random()}`,
				label: link.label,
				href,
				external,
				newTab: link.newTab || external,
			};
		});
	});
};

// Helper function to process footer links
// const processFooterLinks = (
// 	footerColumns: Tenant["footer"]["columns"],
// ) => {
// 	if (!footerColumns) return [];

// 	return footerColumns.map((column) => ({
// 		title: column.title,
// 		links:
// 			column.links?.flatMap((linkGroup) => {
// 				if (!linkGroup.links) return [];

// 				return linkGroup.links.map((linkItem) => {
// 					const { link } = linkItem;
// 					let href = "#";
// 					let external = false;

// 					switch (link.type) {
// 						case "custom":
// 							href = link.url || "#";
// 							external = href.startsWith("http") || href.startsWith("//");
// 							break;
// 						case "reference":
// 							if (link.reference && typeof link.reference.value === "string") {
// 								href = `/${link.reference.value}`;
// 							} else if (
// 								link.reference &&
// 								typeof link.reference.value === "object"
// 							) {
// 								href = `/${link.reference.value.id}`;
// 							}
// 							break;
// 						case "predefined":
// 							href = link.predefined || "#";
// 							break;
// 						default:
// 							href = link.url || "#";
// 							break;
// 					}

// 					return {
// 						id: linkItem.id || `${href}-${Math.random()}`,
// 						label: link.label,
// 						href,
// 						external,
// 						newTab: link.newTab || external,
// 					};
// 				});
// 			}) || [],
// 	}));
// };

// Helper function to get logo URL safely
export const getLogoUrl = (siteLogo: Tenant["siteLogo"]) => {
	if (typeof siteLogo === "object" && siteLogo?.url) {
		return siteLogo.url;
	}
	return null;
};
