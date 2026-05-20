import type React from "react";
import { LowImpactHero } from "@/blocks/heros/LowImpact";
import { UnifiedHero } from "@/blocks/heros/UnifiedHero";
import type { Page } from "@/payload-types";

export const RenderHero: React.FC<Page["hero"]> = (props) => {
	const { type } = props || {};

	if (!type || type === "none") return null;

	// Use UnifiedHero for high and medium impact with layout options
	if (type === "highImpact" || type === "mediumImpact") {
		return <UnifiedHero {...props} />;
	}

	if (type === "lowImpact") {
		return <LowImpactHero {...props} />;
	}

	return null;
};
