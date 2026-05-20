import type { CollectionConfig } from "payload";
import { anyone } from "@/access/anyone";
import { authenticated } from "@/access/authenticated";

export const Vendors: CollectionConfig = {
	slug: "vendors",
	trash: true,
	labels: { singular: "Vendor", plural: "Vendors" },
	admin: {
		useAsTitle: "name",
		group: "Purchasing",
		defaultColumns: ["name", "code", "email", "phone", "updatedAt"],
	},
	access: {
		read: anyone,
		create: authenticated,
		update: authenticated,
		delete: authenticated,
	},
	fields: [
		{ name: "name", type: "text", required: true },
		{
			name: "code",
			type: "text",
			required: true,
			unique: true,
			hooks: {
				beforeChange: [
					({ value, data }) => {
						if (value) return value.toUpperCase();
						const prefix = (data?.name || "VND")
							.substring(0, 3)
							.toUpperCase()
							.replace(/[^A-Z0-9]/g, "");
						const ts = Date.now().toString().slice(-6);
						return `${prefix}${ts}`;
					},
				],
			},
		},
		{ name: "email", type: "email" },
		{ name: "phone", type: "text" },
		{
			name: "address",
			type: "group",
			fields: [
				{ name: "line1", type: "text" },
				{ name: "line2", type: "text" },
				{
					type: "row",
					fields: [
						{ name: "city", type: "text", admin: { width: "33%" } },
						{ name: "state", type: "text", admin: { width: "33%" } },
						{ name: "zip", type: "text", admin: { width: "33%" } },
					],
				},
				{ name: "country", type: "text" },
			],
		},
		{ name: "taxId", type: "text" },
		{ name: "isActive", type: "checkbox", defaultValue: true },
		{ name: "notes", type: "textarea" },
	],
};
