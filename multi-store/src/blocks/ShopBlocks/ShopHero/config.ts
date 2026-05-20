import type { Block } from "payload";

export const ShopHero: Block = {
	slug: "shop-hero",
	labels: {
		singular: "Shop Hero",
		plural: "Shop Heroes",
	},
	interfaceName: "ShopHeroBlock",
	fields: [
		{
			name: "title",
			type: "text",
			label: "Title",
			required: true,
			admin: {
				description: "Main hero title",
			},
		},
		{
			name: "subtitle",
			type: "text",
			label: "Subtitle",
			admin: {
				description: "Optional subtitle displayed above the title",
			},
		},
		{
			name: "description",
			type: "textarea",
			label: "Description",
			admin: {
				description: "Optional description text below the title",
			},
		},
		{
			name: "backgroundImage",
			type: "upload",
			relationTo: "media",
			label: "Background Image",
			admin: {
				description: "Hero background image",
			},
		},
		{
			name: "showOverlay",
			type: "checkbox",
			label: "Show Overlay",
			defaultValue: true,
			admin: {
				description:
					"Add dark overlay over background image for better text readability",
			},
		},
		{
			name: "overlayOpacity",
			type: "number",
			label: "Overlay Opacity",
			defaultValue: 40,
			min: 0,
			max: 100,
			admin: {
				condition: (_, siblingData) => siblingData.showOverlay,
				description: "Overlay opacity percentage (0-100)",
			},
		},
		{
			name: "textAlignment",
			type: "select",
			label: "Text Alignment",
			defaultValue: "center",
			options: [
				{ label: "Left", value: "left" },
				{ label: "Center", value: "center" },
				{ label: "Right", value: "right" },
			],
			admin: {
				description: "Text alignment within the hero section",
			},
		},
		{
			name: "showCta",
			type: "checkbox",
			label: "Show Call to Action",
			defaultValue: false,
			admin: {
				description: "Display a call-to-action button",
			},
		},
		{
			name: "ctaText",
			type: "text",
			label: "CTA Text",
			admin: {
				condition: (_, siblingData) => siblingData.showCta,
				description: "Call-to-action button text",
			},
		},
		{
			name: "ctaLink",
			type: "text",
			label: "CTA Link",
			admin: {
				condition: (_, siblingData) => siblingData.showCta,
				description: "Call-to-action button link",
			},
		},
	],
};
