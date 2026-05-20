import type React from "react";
import { UnifiedHero } from "@/blocks/heros/UnifiedHero";
import type { Page } from "@/payload-types";

export const LowImpactHero: React.FC<Page["hero"]> = (props) => {
	// LowImpact defaults to centered layout with small height
	const heroProps = {
		...props,
		layout: props.layout || "centered",
		settings: {
			...props.settings,
			height: props.settings?.height || "small",
			contentAlignment: props.settings?.contentAlignment || "center",
			verticalAlignment: props.settings?.verticalAlignment || "center",
			enableOverlay: props.settings?.enableOverlay !== false,
		},
	};

	return <UnifiedHero {...heroProps} />;
};
