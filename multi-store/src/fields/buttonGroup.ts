import type { ArrayField, Field } from "payload";
import deepMerge from "@/utils/deepMerge";
import type {
	ButtonLinkColor,
	ButtonLinkSize,
	ButtonLinkVariant,
} from "./button";
import { buttonLink } from "./button";

type LinkGroupType = (options?: {
	variant?: ButtonLinkVariant[] | false;
	overrides?: Partial<ArrayField>;
	color?: ButtonLinkColor;
	size?: ButtonLinkSize;
}) => Field;

export const buttonLinkGroup: LinkGroupType = ({
	variant,
	size,
	color,
	overrides = {},
} = {}) => {
	const generatedLinkGroup: Field = {
		name: "buttonLinks",
		type: "array",
		fields: [
			buttonLink({
				variant: variant,
				color: color,
				size: size,
				overrides: overrides,
			}),
		],
		admin: {
			initCollapsed: true,
			width: "100%",
		},
	};

	return deepMerge(generatedLinkGroup, overrides);
};
