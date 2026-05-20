import type { CollectionConfig } from "payload";
import { authenticated } from "@/access/authenticated";

const StateCollection: CollectionConfig = {
	slug: "states",
	labels: { singular: "State", plural: "States" },
	access: {
		read: () => true,
		create: authenticated,
		update: authenticated,
		delete: authenticated,
	},
	admin: {
		useAsTitle: "name",
		group: "Settings",
	},
	fields: [
		{
			name: "name",
			type: "text",
			required: true,
		},
		{
			name: "code",
			type: "text",
			required: true,
			unique: true,
			admin: {
				description: "State or province code (e.g., CA for California)",
			},
		},
		{
			name: "country",
			type: "relationship",
			relationTo: "countries",
			required: true,
			admin: {
				description: "The country this state/province belongs to.",
			},
		},

		{
			type: "group",
			label: "Relationships",
			virtual: true,
			fields: [
				{
					type: "join",
					name: "cities",
					on: "state",
					collection: "cities",
				},
			],
		},
	],
};

export { StateCollection };
