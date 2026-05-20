import type { Block } from "payload";

export const MaintenanceBlock: Block = {
	slug: "maintenance",
	interfaceName: "MaintenanceBlock",
	labels: { singular: "Maintenance", plural: "Maintenance" },
	fields: [
		{ name: "title", type: "text", defaultValue: "We'll be back soon" },
		{
			name: "message",
			type: "textarea",
			defaultValue: "We're performing scheduled maintenance.",
		},
		{
			name: "showContact",
			type: "checkbox",
			defaultValue: true,
			label: "Show Contact",
		},
		{ name: "contactEmail", type: "email" },
		{ name: "contactUrl", type: "text", label: "Contact URL" },
	],
};
