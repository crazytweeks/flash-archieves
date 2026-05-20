import type { Block } from "payload";

export const AIChatOverlayModernBlock: Block = {
	slug: "aiChatOverlayModern",
	interfaceName: "AIChatOverlayModernBlockProps",
	labels: {
		singular: "AI Chat Overlay (Modern)",
		plural: "AI Chat Overlays (Modern)",
	},
	admin: {
		group: "Interactive",
	},
	imageURL: "/payload/blocks/AIChatOverlay.jpg",
	fields: [
		{
			name: "title",
			type: "text",
			label: "Chat Title",
			defaultValue: "AI Chat Assistant",
			required: true,
		},
		{
			name: "description",
			type: "textarea",
			label: "Description",
			admin: {
				description: "Optional tooltip text shown near the chat button",
			},
		},
		{
			name: "position",
			type: "select",
			label: "Position",
			defaultValue: "bottom-right",
			options: [
				{
					label: "Bottom Right",
					value: "bottom-right",
				},
				{
					label: "Bottom Left",
					value: "bottom-left",
				},
				{
					label: "Top Right",
					value: "top-right",
				},
				{
					label: "Top Left",
					value: "top-left",
				},
				{
					label: "Center (Modal)",
					value: "center",
				},
			],
			required: true,
		},
		{
			name: "autoOpen",
			type: "checkbox",
			label: "Auto Open on Page Load",
			defaultValue: false,
			admin: {
				description: "Automatically open the chat when the page loads",
			},
		},
		{
			name: "theme",
			type: "select",
			label: "Theme",
			defaultValue: "gradient",
			options: [
				{
					label: "Gradient (Primary to Secondary)",
					value: "gradient",
				},
				{
					label: "Primary",
					value: "primary",
				},
				{
					label: "Secondary",
					value: "secondary",
				},
				{
					label: "Success",
					value: "success",
				},
			],
		},
		{
			name: "enableExport",
			type: "checkbox",
			label: "Enable Chat Export",
			defaultValue: true,
			admin: {
				description: "Allow users to export chat history as JSON",
			},
		},
		{
			name: "showToolCalls",
			type: "checkbox",
			label: "Show Tool Calls",
			defaultValue: true,
			admin: {
				description: "Display tool calls and results in the chat interface",
			},
		},
		{
			name: "enabled",
			type: "checkbox",
			label: "Enabled",
			defaultValue: true,
			required: true,
		},
	],
};
