import type React from "react";
import { UnifiedHero } from "@/blocks/heros/UnifiedHero";
import type { Page } from "@/payload-types";

export const HighImpactHero: React.FC<Page["hero"]> = (props) => {
	// HighImpact defaults to overlay layout with full height
	const heroProps = {
		...props,
		layout: props.layout || "overlay",
		settings: {
			...props.settings,
			height: props.settings?.height || "large",
			contentAlignment: props.settings?.contentAlignment || "center",
			verticalAlignment: props.settings?.verticalAlignment || "center",
			enableOverlay: props.settings?.enableOverlay !== false,
		},
	};

	return <UnifiedHero {...heroProps} />;
};
