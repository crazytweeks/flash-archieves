import type { Block } from "payload";

export const AIChatOverlayBlock: Block = {
	slug: "aiChatOverlay",
	interfaceName: "AIChatOverlayBlockProps",
	labels: {
		singular: "AI Chat Overlay",
		plural: "AI Chat Overlays",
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
			defaultValue: "AI Assistant",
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
			name: "enableTools",
			type: "checkbox",
			label: "Enable AI Tools",
			defaultValue: true,
			admin: {
				description: "Allow the AI to use MCP tools for enhanced functionality",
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
			name: "allowedRoles",
			type: "select",
			label: "Allowed User Roles",
			hasMany: true,
			options: [
				{
					label: "All Users",
					value: "all",
				},
				{
					label: "Admin",
					value: "admin",
				},
				{
					label: "Tenant Admin",
					value: "tenant-admin",
				},
				{
					label: "Staff",
					value: "staff",
				},
				{
					label: "Customer",
					value: "customer",
				},
			],
			defaultValue: ["all"],
			admin: {
				description: "Restrict chat access to specific user roles",
			},
		},
		{
			name: "theme",
			type: "select",
			label: "Theme",
			defaultValue: "auto",
			options: [
				{
					label: "Auto (Follow System)",
					value: "auto",
				},
				{
					label: "Light",
					value: "light",
				},
				{
					label: "Dark",
					value: "dark",
				},
			],
		},
		{
			name: "enabled",
			type: "checkbox",
			label: "Enabled",
			defaultValue: true,
			admin: {
				description: "Toggle to enable or disable the chat overlay",
			},
		},
	],
};
