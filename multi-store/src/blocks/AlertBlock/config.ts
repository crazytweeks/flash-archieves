import type { AlertProps } from "@heroui/alert";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import type { Block } from "payload";

type Variants = NonNullable<AlertProps["variant"]>;
type Colors = NonNullable<AlertProps["color"]>;

// Create a mapping object that matches the union type
const variantMap = [
	"flat",
	"faded",
	"bordered",
	"solid",
] as const satisfies Variants[];

const colorMap = [
	"default",
	"primary",
	"secondary",
	"success",
	"warning",
	"danger",
] as const satisfies Colors[];

const createOptionsFromMap = <T extends string>(map: readonly T[]) => {
	return map.map((value) => ({
		label: value.charAt(0).toUpperCase() + value.slice(1),
		value,
	})) satisfies Array<{ label: string; value: T }>;
};

const variantOptions = createOptionsFromMap(variantMap);
const alertColorOptions = createOptionsFromMap(colorMap);

export const AlertBlock: Block = {
	slug: "alert",
	dbName: "alert",
	labels: {
		singular: "Alert",
		plural: "Alerts",
	},
	admin: {
		group: "Content",
	},
	fields: [
		{
			name: "variant",
			type: "select",
			defaultValue: undefined,
			options: variantOptions,
			label: "Alert Variant",
			required: false,
		},
		{
			name: "color",
			type: "select",
			defaultValue: undefined,
			options: alertColorOptions,
			label: "Alert Color",
			required: false,
		},
		{
			name: "title",
			type: "text",
			label: "Title",
			required: false,
		},
		{
			name: "description",
			type: "richText",
			editor: lexicalEditor({}),
			label: "Description",
			required: true,
		},
	],
	interfaceName: "AlertBlock",
	imageURL: "/payload/blocks/AlertBlock.png",
};
