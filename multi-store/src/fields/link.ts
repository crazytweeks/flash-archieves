import type { ButtonProps } from "@heroui/button";
import type { Field } from "payload";
import deepMerge from "@/utils/deepMerge";

export type LinkAppearances = NonNullable<ButtonProps["variant"]>;

// Extract LinkAppearances as an array
export const linkAppearances: LinkAppearances[] = [
	"bordered",
	"faded",
	"flat",
	"ghost",
	"light",
	"shadow",
	"solid",
];

// Helper to capitalize first letter
function capitalize(str: string) {
	return str.charAt(0).toUpperCase() + str.slice(1);
}

// Create appearanceOptions object
export const appearanceOptions: Record<
	LinkAppearances,
	{ label: string; value: string }
> = Object.fromEntries(
	linkAppearances.map((key) => [key, { label: capitalize(key), value: key }]),
) as Record<LinkAppearances, { label: string; value: string }>;

type LinkType = (options?: {
	appearances?: LinkAppearances[] | false;
	disableLabel?: boolean;
	overrides?: Partial<Pick<Field, "admin" | "type" | "custom">>;
}) => Field;

export const link: LinkType = ({
	appearances,
	disableLabel = false,
	overrides = {},
} = {}) => {
	const linkResult: Field = {
		name: "link",
		type: "group",
		admin: {
			hideGutter: true,
		},
		fields: [
			{
				type: "row",
				fields: [
					{
						name: "type",
						type: "radio",
						admin: {
							layout: "horizontal",
							width: "50%",
						},
						defaultValue: "reference",
						options: [
							{
								label: "Internal link",
								value: "reference",
							},
							{
								label: "Predefined",
								value: "predefined",
							},
							{
								label: "Custom",
								value: "custom",
							},
						],
					},
					{
						name: "newTab",
						type: "checkbox",
						admin: {
							style: {
								alignSelf: "flex-end",
							},
							width: "50%",
						},
						label: "Open in new tab",
					},
				],
			},
		],
	};

	const linkTypes: Field[] = [
		{
			name: "reference",
			type: "relationship",
			admin: {
				condition: (_, siblingData) => siblingData?.type === "reference",
			},
			label: "Document to link to",
			relationTo: ["pages"],
			required: true,
		},
		{
			name: "url",
			type: "text",
			admin: {
				condition: (_, siblingData) => siblingData?.type === "custom",
			},
			label: "Custom URL",
			required: true,
		},
		{
			name: "predefined",
			type: "select",
			admin: {
				condition: (_, siblingData) => siblingData?.type === "predefined",
			},
			label: "Predefined link",
			options: [
				{ label: "Home", value: "/" },
				{ label: "Shop", value: "/shop" },
				{ label: "Contact", value: "/contact" },
				{ label: "Post", value: "/post" },
				{ label: "Account", value: "/account" },
			],
			required: true,
		},
	];

	if (!disableLabel) {
		linkTypes.map((linkType) => ({
			...linkType,
			admin: {
				...linkType.admin,
				width: "50%",
			},
		}));

		linkResult.fields.push({
			type: "row",
			fields: [
				...linkTypes,
				{
					name: "label",
					type: "text",
					admin: {
						width: "50%",
					},
					label: "Label",
					required: true,
				},
			],
		});
	} else {
		linkResult.fields = [...linkResult.fields, ...linkTypes];
	}

	if (appearances !== false) {
		let appearanceOptionsToUse = Object.values(appearanceOptions);

		if (appearances) {
			appearanceOptionsToUse = appearances.map(
				(appearance) => appearanceOptions[appearance],
			);
		}

		linkResult.fields.push({
			type: "row",
			fields: [
				{
					name: "appearance",
					type: "select",
					label: "Link Appearance",
					admin: {
						description: "Choose how the link should be rendered.",
						width: "50%",
					},
					required: false,
					defaultValue: "bordered",
					options: appearanceOptionsToUse,
				},
				{
					name: "color",
					type: "select",
					label: "Link Color",
					admin: {
						description: "Choose the color of the link.",
						width: "50%",
					},
					defaultValue: "default",
					options: [
						{ label: "Default", value: "default" },
						{ label: "Primary", value: "primary" },
						{ label: "Secondary", value: "secondary" },
						{ label: "Success", value: "success" },
						{ label: "Danger", value: "danger" },
					],
				},
			],
		});
	}

	return deepMerge(linkResult, overrides);
};
