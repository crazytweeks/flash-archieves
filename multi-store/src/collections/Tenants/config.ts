import {
	CookieOverlayBlock,
	OfferOverlayBlock,
} from "@repo/payload-blocks/blocks";
import type { Access, CollectionConfig, TabsField } from "payload";
import { isSuperAdminAccess } from "@/access/isSuperAdmin";
import { AIChatOverlayBlock } from "@/blocks/AIChatOverlay/config";
import { OverlayBlock } from "@/blocks/OverlayBlock/config";
import { slugField } from "@/fields/slug";
import { revalidateTenant } from "@/hooks/revalidation";
import { paymentIntegrationFields } from "@/lib/plugins/razorpay";
import type { Tenant } from "@/payload-types";
import { footerSettingsFields } from "./fields/footerSettings";
import { headerSettingsFields } from "./fields/headerSettings";
import { siteSettingsFields } from "./fields/siteSettings";
import { updateAndDeleteAccess } from "./hooks/updateAndDelete";

const readAccess: Access<Tenant> = ({ req }) => {
	if (isSuperAdminAccess({ req })) {
		return true;
	}

	return {
		allowPublicRead: {
			equals: true,
		},
	};
};

const overlays: TabsField["tabs"][number] = {
	name: "overlays",
	label: "Page Overlays",
	fields: [
		{
			name: "enabled",
			type: "checkbox",
			label: "Enable Page Overlays",
			defaultValue: false,
			admin: {
				description: "Enable overlay system for this specific page",
			},
		},
		{
			name: "overlayBlocks",
			type: "blocks",
			label: "Overlay Blocks",
			blocks: [
				OverlayBlock,
				CookieOverlayBlock,
				OfferOverlayBlock,
				AIChatOverlayBlock,
			],
			admin: {
				condition: (_, siblingData) => siblingData.enabled,
				description: "Configure overlays that will appear only on this page",
				initCollapsed: true,
			},
		},
	],
};

export const TenantsCollection: CollectionConfig = {
	slug: "tenants",
	dbName: "tenants",
	trash: true,
	labels: {
		singular: "Tenant",
		plural: "Tenants",
	},
	custom: {
		listOrder: 300,
	},
	access: {
		create: isSuperAdminAccess,
		delete: updateAndDeleteAccess,
		read: readAccess,
		update: updateAndDeleteAccess,
	},
	admin: {
		defaultColumns: [
			"name",
			"slug",
			"siteLogo",
			"domain",
			"allowPublicRead",
			"isActive",
			"appearance.theme",
			"maintenance.enable",
			"updatedAt",
		],
		useAsTitle: "name",
		livePreview: {
			url: async ({ req }) => {
				// const { enable, isEnabled } = await draftMode();
				if (!req.user) return "";
				const url = "/tenant";
				// if (isEnabled) {
				// 	return `${url}?draft=true`;
				// } else enable();
				return url;
			},
		},
		preview: () => {
			return "/tenant";
		},
	},
	hooks: {
		afterChange: [revalidateTenant],
	},
	fields: [
		{
			type: "tabs",
			label: "Settings",
			tabs: [
				{
					label: "General",
					fields: [
						{
							name: "name",
							type: "text",
							required: true,
							admin: {
								position: "sidebar",
							},
						},
						{
							name: "domain",
							type: "text",
							admin: {
								position: "sidebar",
								description: "Used for domain-based tenant handling",
							},
						},
						{
							name: "addonDomains",
							type: "array",
							maxRows: 3,
							admin: {
								disabled: true,
								position: "sidebar",
								description:
									"Not used yet, but can be used for addon domains when feature is implemented",
							},
							dbName: "addonDomains",
							label: "Addon Domains",
							fields: [
								{
									label: "Domain",
									name: "domain",
									type: "text",
									required: true,
								},
							],
						},
						...slugField("name"),
						{
							name: "allowPublicRead",
							type: "checkbox",
							admin: {
								readOnly: true,
								description:
									"If checked, logging in is not required to read. Useful for building public pages. Disabled for now.",
								position: "sidebar",
							},
							defaultValue: true,
							index: true,
						},
						{
							name: "isActive",
							type: "checkbox",
							admin: {
								position: "sidebar",
							},
							defaultValue: true,
						},
					],
				},
				{
					label: "Site Settings",
					fields: siteSettingsFields,
				},
				{
					label: "Header",
					fields: headerSettingsFields,
				},
				{
					label: "Footer",
					fields: footerSettingsFields,
				},
				{
					label: "Integrations",
					fields: paymentIntegrationFields,
				},
				{
					label: "Advanced",
					fields: [
						{
							type: "collapsible",
							label: "Multi-Host Cache Revalidation",
							admin: {
								initCollapsed: true,
								description:
									"Configure connected hosts for automatic cache revalidation across multiple deployments",
							},
							fields: [
								{
									name: "enableMultiHostRevalidation",
									type: "checkbox",
									label: "Enable Multi-Host Revalidation",
									defaultValue: false,
									admin: {
										description:
											"When enabled, cache revalidation will be triggered on all connected hosts when content changes",
									},
								},
								{
									name: "connectedHosts",
									type: "array",
									label: "Connected Hosts",
									admin: {
										condition: (_, siblingData) =>
											siblingData?.enableMultiHostRevalidation,
										description:
											"Add all deployment hosts that should receive cache revalidation requests",
									},
									fields: [
										{
											name: "name",
											type: "text",
											label: "Host Name",
											required: true,
											admin: {
												description:
													"Friendly name for this host (e.g., 'Production', 'Staging', 'CDN')",
											},
										},
										{
											name: "url",
											type: "text",
											label: "Host URL",
											required: true,
											admin: {
												description:
													"Full URL including protocol (e.g., https://example.com)",
											},
										},
										{
											name: "apiKey",
											type: "text",
											label: "API Key",
											required: true,
											admin: {
												description:
													"Revalidation API key for this host (should match REVALIDATION_API_KEY on target host)",
											},
										},
										{
											name: "enabled",
											type: "checkbox",
											label: "Enabled",
											defaultValue: true,
											admin: {
												description:
													"Uncheck to temporarily disable revalidation for this host",
											},
										},
										{
											name: "lastRevalidation",
											type: "date",
											label: "Last Successful Revalidation",
											admin: {
												readOnly: true,
												description:
													"Timestamp of the last successful revalidation request to this host",
											},
										},
									],
								},
							],
						},
						{
							type: "collapsible",
							label: "Linked Collections With Tenant Field",
							admin: {
								initCollapsed: true,
								description:
									"Configure linked collections that should include the tenant field",
							},
							fields: [
								// {
								// 	type: "join",
								// 	virtual: true,
								// 	collection: "users",
								// 	hasMany: true,
								// 	on: "name",
								// 	label: "Users",
								// 	name: "linkedUsers",
								// },
							],
						},
					],
				},
				overlays,
				// {
				// 	label: "SEO",
				// 	fields: [],
				// },
			],
		},
	],
};
