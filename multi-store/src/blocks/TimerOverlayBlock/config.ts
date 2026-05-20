import type { Block } from "payload";

export const TimerOverlayBlock: Block = {
	slug: "timerOverlayBlock",
	labels: {
		singular: "Timer Overlay",
		plural: "Timer Overlays",
	},
	fields: [
		{
			name: "title",
			type: "text",
			label: "Title",
			admin: {
				description: "Optional title displayed above the timer",
			},
		},
		{
			name: "message",
			type: "textarea",
			label: "Message",
			admin: {
				description: "Optional message displayed with the timer",
			},
		},
		{
			name: "endDateTime",
			type: "date",
			label: "End Date & Time",
			required: true,
			admin: {
				date: {
					pickerAppearance: "dayAndTime",
					displayFormat: "d MMM yyy h:mm:ss a",
				},
				description: "When the timer should end",
			},
		},
		{
			name: "position",
			type: "select",
			label: "Position",
			required: true,
			defaultValue: "top-right",
			options: [
				{ label: "Top Left", value: "top-left" },
				{ label: "Top Right", value: "top-right" },
				{ label: "Top Center", value: "top-center" },
				{ label: "Bottom Left", value: "bottom-left" },
				{ label: "Bottom Right", value: "bottom-right" },
				{ label: "Bottom Center", value: "bottom-center" },
				{ label: "Center", value: "center" },
			],
			admin: {
				description: "Where the timer should appear on the page",
			},
		},
		{
			name: "size",
			type: "select",
			label: "Size",
			required: true,
			defaultValue: "medium",
			options: [
				{ label: "Small", value: "small" },
				{ label: "Medium", value: "medium" },
				{ label: "Large", value: "large" },
			],
			admin: {
				description: "Size of the timer display",
			},
		},
		{
			name: "style",
			type: "group",
			label: "Styling",
			fields: [
				{
					name: "backgroundColor",
					type: "text",
					label: "Background Color",
					defaultValue: "#1f2937",
					admin: {
						description: "CSS color value (e.g., #1f2937, rgb(31,41,55))",
					},
				},
				{
					name: "textColor",
					type: "text",
					label: "Text Color",
					defaultValue: "#ffffff",
					admin: {
						description: "CSS color value for text",
					},
				},
				{
					name: "accentColor",
					type: "text",
					label: "Accent Color",
					defaultValue: "#3b82f6",
					admin: {
						description: "CSS color value for numbers and highlights",
					},
				},
				{
					name: "borderColor",
					type: "text",
					label: "Border Color",
					defaultValue: "#e2e8f0",
					admin: {
						description: "CSS color value for border",
					},
				},
				{
					name: "borderRadius",
					type: "select",
					label: "Border Radius",
					defaultValue: "rounded",
					options: [
						{ label: "None", value: "none" },
						{ label: "Small", value: "sm" },
						{ label: "Medium", value: "rounded" },
						{ label: "Large", value: "lg" },
						{ label: "Full", value: "full" },
					],
				},
				{
					name: "shadow",
					type: "checkbox",
					label: "Drop Shadow",
					defaultValue: true,
				},
			],
		},
		{
			name: "behavior",
			type: "group",
			label: "Behavior",
			fields: [
				{
					name: "dismissible",
					type: "checkbox",
					label: "Dismissible",
					defaultValue: true,
					admin: {
						description: "Allow users to close the timer",
					},
				},
				{
					name: "hideWhenExpired",
					type: "checkbox",
					label: "Hide When Expired",
					defaultValue: true,
					admin: {
						description: "Automatically hide when countdown reaches zero",
					},
				},
				{
					name: "showExpiredMessage",
					type: "checkbox",
					label: "Show Expired Message",
					defaultValue: false,
					admin: {
						description: "Show a message when timer expires",
						condition: (_, siblingData) => !siblingData.hideWhenExpired,
					},
				},
				{
					name: "expiredMessage",
					type: "text",
					label: "Expired Message",
					defaultValue: "Time's up!",
					admin: {
						condition: (_, siblingData) => siblingData.showExpiredMessage,
					},
				},
				{
					name: "autoHide",
					type: "checkbox",
					label: "Auto Hide",
					defaultValue: false,
					admin: {
						description: "Automatically hide after a set time",
					},
				},
				{
					name: "hideAfter",
					type: "number",
					label: "Hide After (seconds)",
					defaultValue: 30,
					admin: {
						condition: (_, siblingData) => siblingData.autoHide,
						description: "Number of seconds before auto-hiding",
					},
				},
			],
		},
		{
			name: "actionButton",
			type: "group",
			label: "Action Button",
			admin: {
				description: "Optional button to include with the timer",
			},
			fields: [
				{
					name: "show",
					type: "checkbox",
					label: "Show Action Button",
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
					name: "style",
					type: "select",
					label: "Button Style",
					defaultValue: "outline",
					options: [
						{ label: "Solid", value: "solid" },
						{ label: "Outline", value: "outline" },
						{ label: "Light", value: "light" },
						{ label: "Flat", value: "flat" },
						{ label: "Faded", value: "faded" },
						{ label: "Shadow", value: "shadow" },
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
				description: "Enable or disable this timer overlay",
			},
		},
	],
	interfaceName: "TimerOverlayBlockProps",
};
