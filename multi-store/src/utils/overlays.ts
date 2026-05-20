import type {
	AIChatOverlayBlockProps,
	AIChatOverlayModernBlockProps,
	CookieBlockProps,
	OfferOverlayBlockProps,
	OverlayBlock,
	Page,
	Tenant,
} from "@/payload-types";

type BlocksType =
	| OverlayBlock
	| CookieBlockProps
	| OfferOverlayBlockProps
	| AIChatOverlayBlockProps
	| AIChatOverlayModernBlockProps;
export interface TenantOverlaySettings {
	enabled: boolean;
	overlayBlocks?: BlocksType[];
}

export const getTenantOverlays = (tenant: Partial<Tenant>): BlocksType[] => {
	if (!tenant?.overlays?.enabled || !tenant.overlays.overlayBlocks) {
		return [];
	}

	return tenant.overlays.overlayBlocks.filter(
		(overlay) => overlay.enabled !== false,
	);
};

export const getPageOverlays = (page: Page) => {
	if (!page?.overlays?.enabled || !page.overlays.overlayBlocks) {
		return [];
	}

	return page.overlays.overlayBlocks.filter(
		(overlay) => overlay.enabled !== false,
	);
};
