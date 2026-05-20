import type { CollectionConfig } from "payload";
import { anyone } from "@/access/anyone";
import { authenticated } from "@/access/authenticated";

export const ServiceUsers: CollectionConfig = {
	slug: "service-users",
	labels: { singular: "Service User", plural: "Service Users" },
	admin: {
		useAsTitle: "name",
		group: "Service Management",
		defaultColumns: [
			"name",
			"employeeId",
			"specializations",
			"currentWorkload",
			"isActive",
		],
	},
	access: {
		read: anyone,
		create: authenticated,
		update: authenticated,
		delete: authenticated,
	},
	hooks: {
		afterChange: [
			async ({ doc, operation }) => {
				if (operation === "update") {
					// TODO: Recalculate workload when assignments change
					console.log(`Service user updated: ${doc.name}`);
				}
			},
		],
	},
	fields: [
		{
			name: "name",
			type: "text",
			required: true,
			admin: {
				description: "Full name of the service technician",
			},
		},
		{
			name: "email",
			type: "email",
			required: true,
			admin: {
				description: "Email for notifications and communication",
			},
		},
		{
			name: "phone",
			type: "text",
			admin: {
				description: "Contact phone number",
			},
		},
		{
			name: "employeeId",
			type: "text",
			required: true,
			unique: true,
			admin: {
				description: "Unique employee identifier",
			},
		},
		{
			name: "specializations",
			type: "select",
			hasMany: true,
			options: [
				{ label: "Laptops", value: "laptops" },
				{ label: "Desktop Computers", value: "desktops" },
				{ label: "Mobile Phones", value: "mobiles" },
				{ label: "Tablets", value: "tablets" },
				{ label: "Printers", value: "printers" },
				{ label: "Networking Equipment", value: "networking" },
				{ label: "Gaming Consoles", value: "gaming" },
				{ label: "Audio/Video Equipment", value: "av-equipment" },
				{ label: "Data Recovery", value: "data-recovery" },
				{ label: "Software Issues", value: "software" },
				{ label: "Hardware Diagnostics", value: "diagnostics" },
				{ label: "Component Replacement", value: "components" },
				{ label: "Liquid Damage", value: "liquid-damage" },
				{ label: "Screen Replacement", value: "screen-repair" },
				{ label: "Motherboard Repair", value: "motherboard" },
			],
			admin: {
				description: "Areas of technical specialization",
			},
		},
		{
			name: "skillLevel",
			type: "select",
			required: true,
			defaultValue: "junior",
			options: [
				{ label: "Junior Technician", value: "junior" },
				{ label: "Senior Technician", value: "senior" },
				{ label: "Expert Technician", value: "expert" },
				{ label: "Specialist", value: "specialist" },
				{ label: "Team Lead", value: "lead" },
			],
			admin: {
				description: "Skill level and experience rating",
			},
		},
		{
			name: "currentWorkload",
			type: "number",
			defaultValue: 0,
			min: 0,
			admin: {
				readOnly: true,
				description:
					"Current number of assigned service orders (auto-calculated)",
			},
		},
		{
			name: "maxWorkload",
			type: "number",
			defaultValue: 10,
			min: 1,
			max: 50,
			admin: {
				description: "Maximum number of service orders this user can handle",
			},
		},
		{
			name: "storeLocation",
			type: "relationship",
			relationTo: "locations",
			admin: {
				description: "Primary work location/repair box assignment",
			},
		},
		{
			name: "hourlyRate",
			type: "number",
			min: 0,
			admin: {
				description: "Hourly rate for cost calculation and billing",
			},
		},
		{
			name: "isActive",
			type: "checkbox",
			defaultValue: true,
			admin: {
				description: "Whether this user is available for new assignments",
			},
		},
		{
			name: "workingHours",
			type: "group",
			fields: [
				{
					name: "monday",
					type: "group",
					fields: [
						{
							name: "isWorking",
							type: "checkbox",
							defaultValue: true,
						},
						{
							name: "startTime",
							type: "text",
							defaultValue: "09:00",
							admin: {
								description: "Format: HH:MM (24-hour)",
							},
						},
						{
							name: "endTime",
							type: "text",
							defaultValue: "17:00",
							admin: {
								description: "Format: HH:MM (24-hour)",
							},
						},
					],
				},
				{
					name: "tuesday",
					type: "group",
					fields: [
						{
							name: "isWorking",
							type: "checkbox",
							defaultValue: true,
						},
						{
							name: "startTime",
							type: "text",
							defaultValue: "09:00",
						},
						{
							name: "endTime",
							type: "text",
							defaultValue: "17:00",
						},
					],
				},
				{
					name: "wednesday",
					type: "group",
					fields: [
						{
							name: "isWorking",
							type: "checkbox",
							defaultValue: true,
						},
						{
							name: "startTime",
							type: "text",
							defaultValue: "09:00",
						},
						{
							name: "endTime",
							type: "text",
							defaultValue: "17:00",
						},
					],
				},
				{
					name: "thursday",
					type: "group",
					fields: [
						{
							name: "isWorking",
							type: "checkbox",
							defaultValue: true,
						},
						{
							name: "startTime",
							type: "text",
							defaultValue: "09:00",
						},
						{
							name: "endTime",
							type: "text",
							defaultValue: "17:00",
						},
					],
				},
				{
					name: "friday",
					type: "group",
					fields: [
						{
							name: "isWorking",
							type: "checkbox",
							defaultValue: true,
						},
						{
							name: "startTime",
							type: "text",
							defaultValue: "09:00",
						},
						{
							name: "endTime",
							type: "text",
							defaultValue: "17:00",
						},
					],
				},
				{
					name: "saturday",
					type: "group",
					fields: [
						{
							name: "isWorking",
							type: "checkbox",
							defaultValue: false,
						},
						{
							name: "startTime",
							type: "text",
							defaultValue: "10:00",
						},
						{
							name: "endTime",
							type: "text",
							defaultValue: "14:00",
						},
					],
				},
				{
					name: "sunday",
					type: "group",
					fields: [
						{
							name: "isWorking",
							type: "checkbox",
							defaultValue: false,
						},
						{
							name: "startTime",
							type: "text",
							defaultValue: "10:00",
						},
						{
							name: "endTime",
							type: "text",
							defaultValue: "14:00",
						},
					],
				},
			],
			admin: {
				description: "Weekly working hours schedule",
			},
		},
		{
			name: "certifications",
			type: "array",
			fields: [
				{
					name: "name",
					type: "text",
					required: true,
				},
				{
					name: "issuedBy",
					type: "text",
				},
				{
					name: "issuedDate",
					type: "date",
				},
				{
					name: "expiryDate",
					type: "date",
				},
				{
					name: "certificateNumber",
					type: "text",
				},
			],
			admin: {
				description: "Professional certifications and qualifications",
			},
		},
		{
			name: "performanceRating",
			type: "number",
			min: 1,
			max: 5,
			admin: {
				readOnly: true,
				description: "Performance rating (1-5, auto-calculated)",
			},
		},
		{
			name: "totalServicesCompleted",
			type: "number",
			defaultValue: 0,
			admin: {
				readOnly: true,
				description: "Total number of services completed (auto-calculated)",
			},
		},
		{
			name: "averageCompletionTime",
			type: "number",
			admin: {
				readOnly: true,
				description:
					"Average service completion time in hours (auto-calculated)",
			},
		},
		{
			name: "notes",
			type: "textarea",
			admin: {
				description: "Additional notes about this service user",
			},
		},
	],
};
