import type { GlobalConfig } from "payload";
import { anyone } from "@/access/anyone";
import { authenticated } from "@/access/authenticated";

export const TasksGlobal: GlobalConfig = {
	slug: "tasksPage",
	dbName: "tasksPage",
	label: "Tasks Page",
	access: {
		read: anyone,
		update: authenticated,
		readDrafts: authenticated,
	},
	admin: {
		group: "Site",
		description: "Configure the Tasks landing page layout",
	},
	fields: [
		{
			type: "tabs",
			tabs: [
				{
					label: "Page",
					fields: [
						{
							name: "title",
							type: "text",
							defaultValue: "Tasks",
							required: true,
						},
						{
							name: "intro",
							type: "textarea",
							admin: {
								description: "Short description shown above the tasks list",
							},
						},
					],
				},
				{
					label: "Blocks",
					fields: [
						{
							name: "layout",
							type: "blocks",
							blocks: [
								{
									slug: "tasks-list",
									labels: { singular: "Tasks List", plural: "Tasks Lists" },
									fields: [
										{
											name: "project",
											type: "relationship",
											relationTo: "projects",
											admin: { description: "Filter by project (optional)" },
										},
										{
											name: "status",
											type: "select",
											options: [
												{ label: "Any", value: "any" },
												{ label: "To do", value: "todo" },
												{ label: "In progress", value: "in-progress" },
												{ label: "Blocked", value: "blocked" },
												{ label: "Done", value: "done" },
											],
											defaultValue: "any",
										},
										{
											name: "limit",
											type: "number",
											defaultValue: 25,
											min: 1,
											max: 100,
										},
									],
								},
							],
						},
					],
				},
			],
		},
	],
};

export default TasksGlobal;
