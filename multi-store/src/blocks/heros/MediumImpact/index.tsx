import type React from "react";
import { UnifiedHero } from "@/blocks/heros/UnifiedHero";
import type { Page } from "@/payload-types";

export const MediumImpactHero: React.FC<Page["hero"]> = (props) => {
	// MediumImpact defaults to split layout with medium height
	const heroProps = {
		...props,
		layout: props.layout || "split",
		settings: {
			...props.settings,
			height: props.settings?.height || "medium",
			contentAlignment: props.settings?.contentAlignment || "left",
			verticalAlignment: props.settings?.verticalAlignment || "center",
			enableOverlay: props.settings?.enableOverlay !== false,
		},
	};

	return <UnifiedHero {...heroProps} />;
};
