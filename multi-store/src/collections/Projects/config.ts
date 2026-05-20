import type { CollectionConfig } from "payload";
import { authenticated } from "@/access/authenticated";
import {
	populateCreatedAt,
	populateUpdatedAt,
} from "@/hooks/populateTimestamps";

export const Projects: CollectionConfig = {
	slug: "projects",
	access: {
		read: authenticated,
		create: authenticated,
		update: authenticated,
		delete: authenticated,
	},
	admin: {
		useAsTitle: "name",
	},
	custom: {
		listOrder: 45,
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
			unique: true,
			admin: {
				description: "Short identifier for the project (unique)",
			},
		},
		{
			name: "description",
			type: "textarea",
		},
		{
			name: "status",
			type: "select",
			defaultValue: "active",
			options: [
				{ label: "Active", value: "active" },
				{ label: "Archived", value: "archived" },
			],
		},
		{
			name: "createdAt",
			type: "date",
			defaultValue: () => new Date(),
			admin: {
				position: "sidebar",
				date: {
					pickerAppearance: "dayAndTime",
					displayFormat: "d MMM yyy h:mm:ss a",
				},
				readOnly: true,
			},
		},
		{
			name: "updatedAt",
			type: "date",
			admin: {
				position: "sidebar",
				date: {
					pickerAppearance: "dayAndTime",
					displayFormat: "d MMM yyy h:mm:ss a",
				},
				readOnly: true,
			},
		},
	],
	hooks: {
		beforeChange: [populateCreatedAt, populateUpdatedAt],
	},
};

export default Projects;
