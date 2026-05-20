import type { CollectionConfig, CollectionSlug } from "payload";
import { authenticated } from "@/access/authenticated";
import {
	populateCreatedAt,
	populateUpdatedAt,
} from "@/hooks/populateTimestamps";

export const Tasks: CollectionConfig = {
	slug: "tasks",
	dbName: "tasks",
	access: {
		read: authenticated,
		create: authenticated,
		update: authenticated,
		delete: authenticated,
	},
	admin: {
		useAsTitle: "title",
		defaultColumns: ["title", "status", "priority", "project", "assignees"],
	},
	custom: {
		listOrder: 46,
	},
	fields: [
		{
			name: "title",
			type: "text",
			required: true,
		},
		{
			name: "project",
			type: "relationship",
			// Cast until generated types include the new collection slug
			relationTo: "projects" as unknown as CollectionSlug,
		},
		{
			name: "assignees",
			type: "relationship",
			relationTo: "users",
			hasMany: true,
		},
		{
			name: "status",
			type: "select",
			defaultValue: "todo",
			options: [
				{ label: "To do", value: "todo" },
				{ label: "In progress", value: "in-progress" },
				{ label: "Blocked", value: "blocked" },
				{ label: "Done", value: "done" },
			],
			admin: {
				components: {
					Cell: {
						path: "@/components/payload/cells/TaskStatusCell#TaskStatusCell",
					},
				},
			},
		},
		{
			name: "priority",
			type: "select",
			defaultValue: "medium",
			options: [
				{ label: "Low", value: "low" },
				{ label: "Medium", value: "medium" },
				{ label: "High", value: "high" },
				{ label: "Urgent", value: "urgent" },
			],
			admin: {
				components: {
					Cell: {
						path: "@/components/payload/cells/PriorityCell#PriorityCell",
					},
				},
			},
		},
		{
			name: "dueDate",
			type: "date",
		},
		{
			name: "labels",
			type: "text",
			hasMany: true,
		},
		{
			name: "description",
			type: "richText",
			label: "Description",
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

export default Tasks;
