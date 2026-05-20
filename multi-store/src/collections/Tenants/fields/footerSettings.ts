import type { Field } from "payload";
import { linkGroup } from "@/fields/linkGroup";

export const footerSettingsFields: Field[] = [
	{
		type: "group",
		name: "footer",
		label: "Footer",
		admin: {
			description:
				"Updating footer automatically flushes cached tenant settings (header/footer/theme).",
		},
		fields: [
			{
				name: "design",
				type: "select",
				label: "Footer Design",
				required: true,
				defaultValue: "lessLinks",
				options: [
					{ label: "Less Links (Modern)", value: "lessLinks" },
					{ label: "Full Columns", value: "fullColumns" },
					{ label: "Simple", value: "simple" },
				],
				admin: {
					description: "Select the footer design style",
				},
			},
			{
				name: "columns",
				type: "array",
				label: "Footer Columns",
				maxRows: 4,
				fields: [
					{ name: "title", type: "text", label: "Title" },
					{
						name: "links",
						type: "array",
						label: "Links",
						fields: [linkGroup()],
					},
				],
			},
			{
				name: "socialLinks",
				type: "array",
				label: "Social Links",
				fields: [
					{ name: "platform", type: "text", label: "Platform Name" },
					{ name: "url", type: "text", label: "URL" },
					{
						name: "icon",
						type: "upload",
						label: "Icon",
						relationTo: "logo_icons",
						admin: {
							description: "Upload a custom icon for this social platform",
						},
					},
				],
				admin: {
					condition: (data) =>
						data.footer?.design === "lessLinks" ||
						data.footer?.design === "fullColumns",
				},
			},
			{
				name: "contactInfo",
				type: "group",
				label: "Contact Information",
				admin: {
					condition: (data) => data.footer?.design === "lessLinks",
				},
				fields: [
					{
						name: "address",
						type: "text",
						label: "Address",
					},
					{
						name: "addressLink",
						type: "text",
						label: "Address Link (Google Maps URL)",
					},
					{
						name: "phone",
						type: "text",
						label: "Phone Number",
					},
					{
						name: "email",
						type: "email",
						label: "Email Address",
					},
				],
			},
			{
				name: "showThemeToggle",
				type: "checkbox",
				label: "Show Theme Toggle",
				defaultValue: false,
				admin: {
					condition: (data) => data.footer?.design === "lessLinks",
				},
			},
			{
				name: "bottomText",
				type: "text",
				label: "Bottom Text",
				admin: {
					placeholder: "© {YEAR} Your Company. All rights reserved.",
					description: "Use {YEAR} to automatically insert the current year",
				},
			},
			{
				name: "bottomLinks",
				type: "array",
				label: "Bottom Links",
				maxRows: 5,
				fields: [linkGroup()],
				admin: {
					condition: (data) => data.footer?.design === "lessLinks",
				},
			},
		],
	},
];
