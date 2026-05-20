// import {
// 	CookieOverlayBlock,
// 	OfferOverlayBlock,
// } from "@repo/payload-blocks/blocks";

import type { Field } from "payload";
import { OverlayBlock } from "@/blocks/OverlayBlock/config";

export const pageSettingsFields: Field[] = [
	{
		type: "group",
		name: "seo",
		label: "SEO",
		fields: [
			{ name: "title", type: "text", label: "Default Title" },
			{
				name: "description",
				type: "textarea",
				label: "Default Description",
			},
			{
				name: "image",
				type: "upload",
				relationTo: "logo_icons",
				label: "Default Image",
			},
			{
				name: "noindex",
				type: "checkbox",
				label: "Noindex (robots)",
				defaultValue: false,
			},
			{
				name: "nofollow",
				type: "checkbox",
				label: "Nofollow (robots)",
				defaultValue: false,
			},
		],
	},
	{
		type: "group",
		name: "layout",
		label: "Layout",
		fields: [
			{
				name: "showBreadcrumbs",
				type: "checkbox",
				defaultValue: true,
			},
			{ name: "showSearch", type: "checkbox", defaultValue: true },
		],
	},
	{
		type: "group",
		name: "overlays",
		label: "Global Overlays",
		admin: {
			description: "Overlays that appear on all pages for this tenant",
		},
		fields: [
			{
				name: "enabled",
				type: "checkbox",
				label: "Enable Global Overlays",
				defaultValue: false,
				admin: {
					description: "Enable overlay system for this tenant",
				},
			},
			{
				name: "overlayBlocks",
				type: "blocks",
				label: "Overlay Blocks",
				blocks: [
					OverlayBlock,
					// TimerOverlayBlock,
					// CookieOverlayBlock,
					// OfferOverlayBlock,
				],
				admin: {
					condition: (_, siblingData) => siblingData.enabled,
					description: "Configure overlays that will appear on all pages",
					initCollapsed: true,
				},
			},
		],
	},
];
