import type { CollectionConfig } from "payload";
import { authenticated } from "@/access/authenticated";

const CountryCollection: CollectionConfig = {
	slug: "countries",
	labels: { singular: "Country", plural: "Countries" },
	access: {
		read: () => true,
		create: authenticated,
		update: authenticated,
		delete: authenticated,
	},
	admin: {
		useAsTitle: "name",
		group: "Settings",
		groupBy: true,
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
				description: "ISO 3166-1 alpha-2 country code (e.g., US, CA, GB)",
			},
		},
		{
			name: "capital",
			type: "text",
			required: false,
		},
		{
			name: "region",
			type: "select",
			required: false,
			options: [
				{ label: "Africa", value: "AF" },
				{ label: "Americas", value: "AM" },
				{ label: "Asia", value: "AS" },
				{ label: "Europe", value: "EU" },
				{ label: "Oceania", value: "OC" },
				{ label: "Polar", value: "PO" },
				{ label: "Antarctica", value: "AN" },
				{ label: "Other", value: "OT" },
			],
			admin: {
				description:
					"Geographical region (e.g., AF for Africa, AM for Americas)",
			},
		},
		{
			name: "currency",
			type: "group",
			label: "Currency",
			required: false,
			fields: [
				{ name: "name", type: "text", required: false },
				{ name: "symbol", type: "text", required: false },
				{ name: "code", type: "text", required: false },
			],
			admin: {
				description: "ISO 4217 currency code (e.g., USD, CAD, GBP)",
			},
		},
		{
			name: "language",
			type: "group",
			label: "Primary Language",
			required: false,
			fields: [
				{ name: "code", type: "text", required: false },
				{ name: "name", type: "text", required: false },
			],
			admin: {
				description:
					"Primary language spoken in the country (e.g., English, French)",
			},
		},
		{
			name: "flag",
			type: "text",
			required: false,
			admin: {
				description:
					"Emoji or URL representing the country's flag (e.g., 🇺🇸 or URL to image)",
			},
		},
		{
			name: "phoneCode",
			type: "text",
			required: false,
			admin: {
				description: "International phone code (e.g., +1, +44)",
			},
		},
		{
			name: "isoCode",
			type: "text",
			required: false,
			admin: {
				description: "ISO 3166-1 numeric country code (e.g., 840 for USA)",
			},
		},
		{
			name: "shoppingAllowed",
			type: "checkbox",
			label: "Allow shopping from this country",
			defaultValue: true,
			admin: {
				description:
					"If unchecked, users from this country will not be able to make purchases.",
			},
		},
		{
			type: "group",
			label: "Relationships",
			virtual: true,
			fields: [
				{
					type: "join",
					name: "states",
					on: "country",
					collection: "states",
				},
				{
					type: "join",
					name: "cities",
					on: "country",
					collection: "cities",
				},
			],
		},
	],
};

export { CountryCollection };
