import type { ButtonProps } from "@heroui/button";
import type { Field } from "payload";
import deepMerge from "@/utils/deepMerge";

type ButtonLinkVariant = NonNullable<ButtonProps["variant"]>;
type ButtonLinkColor = NonNullable<ButtonProps["color"]>;
type ButtonLinkSize = NonNullable<ButtonProps["size"]>;

const variantOptions: Record<
	ButtonLinkVariant,
	{ label: string; value: string }
> = {
	bordered: {
		label: "Bordered",
		value: "bordered",
	},
	ghost: {
		label: "Ghost",
		value: "ghost",
	},
	faded: {
		label: "Faded",
		value: "faded",
	},
	solid: {
		label: "Solid",
		value: "solid",
	},
	flat: {
		label: "Flat",
		value: "flat",
	},
	light: {
		label: "Light",
		value: "light",
	},
	shadow: {
		label: "Shadow",
		value: "shadow",
	},
};

type ButtonType = (options?: {
	variant?: ButtonLinkVariant[] | false;
	disableLabel?: boolean;
	overrides?: Record<string, unknown>;
	color?: ButtonLinkColor;
	size?: ButtonLinkSize;
}) => Field;

const buttonLink: ButtonType = ({
	variant,
	color = "default",
	disableLabel = false,
	overrides = {},
} = {}) => {
	const buttonResult: Field = {
		name: "button",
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
								label: "Custom URL",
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

	const buttonTypes: Field[] = [
		{
			name: "reference",
			type: "relationship",
			admin: {
				condition: (_, siblingData) => siblingData?.type === "reference",
			},
			label: "Document to link to",
			relationTo: ["pages", "posts"],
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
	];

	const buttonColor: Field = {
		name: "color",
		type: "select",
		admin: {
			description: "Choose the color of the button.",
			width: "50%",
		},
		defaultValue: color,
		options: [
			{
				label: "Default",
				value: "default",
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
			{
				label: "Danger",
				value: "danger",
			},
			{
				label: "Warning",
				value: "warning",
			},
		],
	};

	const buttonSize: Field = {
		name: "size",
		type: "select",
		admin: {
			width: "50%",
			description: "Choose the size of the button.",
		},
		defaultValue: "md",
		options: [
			{
				label: "Small",
				value: "sm",
			},
			{
				label: "Medium",
				value: "md",
			},
			{
				label: "Large",
				value: "lg",
			},
		],
	};

	if (!disableLabel) {
		buttonTypes.map((linkType) => ({
			...linkType,
			admin: {
				...linkType.admin,
				width: "50%",
			},
		}));

		buttonResult.fields.push({
			type: "row",
			fields: [
				...buttonTypes,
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
		buttonResult.fields = [...buttonResult.fields, ...buttonTypes];
	}

	if (variant !== false) {
		let variantOptionsToUse = [...Object.values(variantOptions)];

		if (variant) {
			variantOptionsToUse = variant.map(
				(appearance) => variantOptions[appearance],
			);
		}

		buttonResult.fields.push({
			name: "variant",
			type: "select",
			admin: {
				description: "Choose how the button link should be rendered.",
			},
			options: variantOptionsToUse,
		});
	}

	buttonResult.fields.push({
		type: "row",
		fields: [buttonColor, buttonSize],
	});

	buttonResult.fields.push({
		name: "customClass",
		type: "text",
		admin: {
			description:
				"Add custom class to the button. Separate multiple classes with a space. Supports Tailwind CSS classes.",
		},
		label: "Custom class",
		required: false,
		defaultValue: "",
	});

	return deepMerge(buttonResult, overrides);
};

export { buttonLink, variantOptions };
export type { ButtonLinkColor, ButtonLinkSize, ButtonLinkVariant };
