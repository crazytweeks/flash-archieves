"use client";

import {
	CookieOverlayComponent,
	OfferOverlay,
} from "@repo/payload-blocks/components";
import { AIChatOverlayModernComponent } from "@/blocks/AIChatOverlayModern";
import { OverlayBlockComponent } from "@/blocks/OverlayBlock/Component";
import { AIChatOverlayComponent } from "@/components/ai/overlay/AIChatOverlay";
import type {
	AIChatOverlayBlockProps,
	AIChatOverlayModernBlockProps,
	CookieBlockProps,
	OfferOverlayBlockProps,
	OverlayBlock,
} from "@/payload-types";

interface OverlayRendererProps {
	overlays?:
		| (
				| OverlayBlock
				| CookieBlockProps
				| OfferOverlayBlockProps
				| AIChatOverlayBlockProps
				| AIChatOverlayModernBlockProps
		  )[]
		| null;
	className?: string;
}

export const OverlayRenderer: React.FC<OverlayRendererProps> = ({
	overlays,
	className,
}) => {
	if (!overlays || overlays.length === 0) return null;

	return (
		<div className={className}>
			{overlays.map((overlay, index) => {
				// Check enabled property only for blocks that have it
				if ("enabled" in overlay && !overlay.enabled) return null;

				switch (overlay.blockType) {
					case "overlay":
						return (
							<OverlayBlockComponent
								key={`overlay-${index}-${overlay.id || Date.now()}`}
								{...overlay}
							/>
						);
					case "cookieOverlayBlock":
						return (
							<CookieOverlayComponent
								key={`cookie-${index}-${overlay.id || Date.now()}`}
								{...overlay}
							/>
						);
					case "offerOverlayBlock":
						return (
							<OfferOverlay
								key={`offer-${index}-${overlay.id || Date.now()}`}
								{...overlay}
							/>
						);
					case "aiChatOverlay":
						return (
							<AIChatOverlayComponent
								key={`ai-chat-${index}-${overlay.id || Date.now()}`}
								{...overlay}
							/>
						);
					case "aiChatOverlayModern":
						return (
							<AIChatOverlayModernComponent
								key={`ai-chat-modern-${index}-${overlay.id || Date.now()}`}
								{...overlay}
							/>
						);
					default:
						return null;
				}
			})}
		</div>
	);
};
