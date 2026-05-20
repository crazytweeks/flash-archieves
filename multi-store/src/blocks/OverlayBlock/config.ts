import { BlocksFeature, lexicalEditor } from "@payloadcms/richtext-lexical";
import type { Block } from "payload";
import { TimerOverlayBlock } from "../TimerOverlayBlock/config";

export const OverlayBlock: Block = {
	slug: "overlay",
	labels: {
		singular: "Overlay",
		plural: "Overlays",
	},
	imageURL: "/payload/blocks/Cookie.png",
	fields: [
		{
			name: "title",
			type: "text",
			label: "Title",
			admin: {
				description: "Optional title for the overlay",
			},
		},
		{
			name: "content",
			type: "richText",
			label: "Content",
			required: true,
			admin: {
				description: "Main content of the overlay",
			},
			editor: lexicalEditor({
				features({ defaultFeatures }) {
					return [
						...defaultFeatures,
						BlocksFeature({
							blocks: [TimerOverlayBlock],
						}),
					];
				},
			}),
		},
		{
			name: "position",
			type: "select",
			label: "Position",
			required: true,
			defaultValue: "top",
			options: [
				{ label: "Top Banner", value: "top" },
				{ label: "Bottom Banner", value: "bottom" },
				{ label: "Center Modal", value: "center" },
				{ label: "Top Right Corner", value: "top-right" },
			],
			admin: {
				description: "Where the overlay should appear on the page",
			},
		},
		{
			name: "style",
			type: "select",
			label: "Style",
			required: true,
			defaultValue: "info",
			options: [
				{ label: "Info", value: "info" },
				{ label: "Success", value: "success" },
				{ label: "Warning", value: "warning" },
				{ label: "Error", value: "error" },
				{ label: "Custom", value: "custom" },
			],
			admin: {
				description: "Visual style of the overlay",
			},
		},
		{
			name: "customBackgroundColor",
			type: "text",
			label: "Custom Background Color",
			admin: {
				description: "CSS color value (e.g., #ff0000, rgb(255,0,0))",
				condition: (_, siblingData) => siblingData.style === "custom",
			},
		},
		{
			name: "dismissible",
			type: "checkbox",
			label: "Dismissible",
			defaultValue: true,
			admin: {
				description: "Allow users to close the overlay",
			},
		},
		{
			name: "autoHide",
			type: "checkbox",
			label: "Auto Hide",
			defaultValue: false,
			admin: {
				description: "Automatically hide the overlay after a delay",
			},
		},
		{
			name: "autoHideDelay",
			type: "number",
			label: "Auto Hide Delay (seconds)",
			defaultValue: 5,
			min: 1,
			max: 30,
			admin: {
				condition: (_, siblingData) => siblingData.autoHide,
				description: "How long to show the overlay before auto-hiding",
			},
		},
		{
			name: "showBackdrop",
			type: "checkbox",
			label: "Show Backdrop",
			defaultValue: false,
			admin: {
				description:
					"Show a semi-transparent backdrop (recommended for center modals)",
				condition: (_, siblingData) => siblingData.position === "center",
			},
		},
		{
			name: "button",
			type: "group",
			label: "Action Button",
			admin: {
				description: "Optional button to include in the overlay",
			},
			fields: [
				{
					name: "show",
					type: "checkbox",
					label: "Show Button",
					defaultValue: false,
				},
				{
					name: "text",
					type: "text",
					label: "Button Text",
					admin: {
						condition: (_, siblingData) => siblingData.show,
					},
				},
				{
					name: "url",
					type: "text",
					label: "Button URL",
					admin: {
						condition: (_, siblingData) => siblingData.show,
					},
				},
				{
					name: "variant",
					type: "select",
					label: "Button Variant",
					defaultValue: "solid",
					options: [
						{ label: "Solid", value: "solid" },
						{ label: "Bordered", value: "bordered" },
						{ label: "Light", value: "light" },
						{ label: "Ghost", value: "ghost" },
					],
					admin: {
						condition: (_, siblingData) => siblingData.show,
					},
				},
			],
		},
		{
			name: "enabled",
			type: "checkbox",
			label: "Enabled",
			defaultValue: true,
			admin: {
				description: "Enable or disable this overlay",
			},
		},
	],
	interfaceName: "OverlayBlock",
};
