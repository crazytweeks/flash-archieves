import { themesNames } from "@repo/providers/styles/heroThemes";
import type { Field } from "payload";

const getThemeLabel = (theme: string) =>
	theme.charAt(0).toUpperCase() + theme.slice(1).replace(/-/g, " ");

export const siteSettingsFields: Field[] = [
	{
		name: "siteName",
		type: "text",
		label: "Site Name",
		required: true,
	},
	{
		name: "siteDescription",
		type: "textarea",
		label: "Site Description",
	},
	{
		name: "siteLogo",
		type: "upload",
		relationTo: "logo_icons",
		label: "Site Logo",
	},
	{
		name: "siteFavicon",
		type: "upload",
		relationTo: "logo_icons",
		label: "Site Favicon",
	},
	{
		type: "group",
		name: "admin",
		label: "Admin",
		fields: [
			{
				name: "adminEmail",
				type: "email",
				label: "Admin Email",
				required: true,
			},
			{
				name: "notificationEmails",
				type: "array",
				label: "Notification Emails",
				minRows: 0,
				fields: [
					{
						name: "email",
						type: "email",
						label: "Email",
						required: true,
					},
				],
			},
		],
	},
	{
		type: "group",
		name: "appearance",
		label: "Appearance",
		fields: [
			{
				name: "theme",
				type: "select",
				label: "Theme",
				options: themesNames.map((theme) => ({
					label: getThemeLabel(theme),
					value: theme,
				})),
			},
		],
	},
	{
		type: "group",
		name: "maintenance",
		label: "Maintenance",
		admin: { description: "Configure site-wide maintenance mode." },
		fields: [
			{
				name: "enable",
				type: "checkbox",
				label: "Enable Maintenance Mode",
				defaultValue: false,
			},
			{
				name: "title",
				type: "text",
				label: "Maintenance Title",
				admin: { placeholder: "We'll be back soon" },
			},
			{
				name: "message",
				type: "textarea",
				label: "Message",
				admin: {
					placeholder: "We're performing scheduled maintenance.",
				},
			},
			{
				name: "expectedReturn",
				type: "date",
				label: "Expected Return (optional)",
			},
			{
				name: "contactEmail",
				type: "email",
				label: "Contact Email",
			},
		],
	},
];
