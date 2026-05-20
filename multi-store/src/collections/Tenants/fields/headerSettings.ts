import type { Field } from "payload";
import { linkGroup } from "@/fields/linkGroup";

export const headerSettingsFields: Field[] = [
	{
		type: "group",
		name: "header",
		label: "Header",
		fields: [
			{
				name: "design",
				type: "select",
				label: "Header Design",
				required: true,
				defaultValue: "modern",
				options: [
					{ label: "Modern", value: "modern" },
					{ label: "Simple", value: "simple" },
					{ label: "Minimal", value: "minimal" },
				],
				admin: {
					description: "Select the header design style",
				},
			},
			{
				name: "logoVariant",
				type: "select",
				label: "Logo Variant",
				options: [
					{ label: "Default", value: "default" },
					{ label: "Inverted", value: "inverted" },
					{ label: "Mark Only", value: "mark-only" },
				],
				defaultValue: "default",
				admin: {
					condition: (data) => data.header?.design !== "minimal",
				},
			},
			{
				type: "row",
				fields: [
					{
						name: "showLogo",
						type: "checkbox",
						label: "Show Logo",
						defaultValue: true,
						admin: {
							condition: (data) => data.header?.design !== "minimal",
							width: "25%",
						},
					},
					{
						name: "showSiteTitle",
						type: "checkbox",
						label: "Show Site Title",
						defaultValue: false,
						admin: {
							condition: (data) => data.header?.design !== "minimal",
							width: "25%",
						},
					},
					{
						name: "showTopBar",
						type: "checkbox",
						label: "Show Top Bar",
						defaultValue: false,
						admin: {
							condition: (data) => data.header?.design === "modern",
							width: "25%",
						},
					},

					{
						name: "showThemeSwitcher",
						type: "checkbox",
						label: "Show Theme Switcher",
						defaultValue: false,
						admin: {
							condition: (data) => data.header?.design === "modern",
							width: "25%",
						},
					},
					{
						name: "isBlurred",
						type: "checkbox",
						label: "Blurred Background",
						defaultValue: true,
						admin: {
							condition: (data) => data.header?.design === "modern",
							width: "25%",
						},
					},
					{
						name: "isBordered",
						type: "checkbox",
						label: "Show Border",
						defaultValue: true,
						admin: {
							condition: (data) => data.header?.design === "modern",
							width: "25%",
						},
					},
				],
			},
			{
				name: "maxWidth",
				type: "select",
				label: "Max Width",
				defaultValue: "full",
				options: [
					{ label: "Small", value: "sm" },
					{ label: "Medium", value: "md" },
					{ label: "Large", value: "lg" },
					{ label: "Extra Large", value: "xl" },
					{ label: "2XL", value: "2xl" },
					{ label: "Full Width", value: "full" },
				],
				admin: {
					condition: (data) => data.header?.design === "modern",
				},
			},
			{
				name: "position",
				type: "select",
				label: "Position",
				defaultValue: "static",
				options: [
					{ label: "Static", value: "static" },
					{ label: "Sticky", value: "sticky" },
					{ label: "Fixed", value: "fixed" },
				],
				admin: {
					condition: (data) => data.header?.design === "modern",
				},
			},
			{
				name: "shouldHideOnScroll",
				type: "checkbox",
				label: "Hide on Scroll",
				defaultValue: false,
				admin: {
					condition: (data) => data.header?.design === "modern",
				},
			},
			{
				name: "navItems",
				type: "array",
				label: "Navigation Items",
				labels: {
					singular: "Nav Item",
					plural: "Nav Items",
				},
				fields: [linkGroup()],
			},
		],
	},
];
