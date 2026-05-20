import type { CollectionConfig } from "payload";
import { authenticated } from "@/access/authenticated";

const CityCollection: CollectionConfig = {
	slug: "cities",
	labels: { singular: "City", plural: "Cities" },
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
			name: "state",
			type: "relationship",
			relationTo: "states",
			required: true,
			admin: {
				description: "The state or province this city belongs to.",
			},
		},
		{
			name: "country",
			type: "relationship",
			relationTo: "countries",
			required: true,
			admin: {
				description: "The country this city belongs to.",
			},
		},
	],
};

export { CityCollection };
