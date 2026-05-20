import type {
	CollectionBeforeChangeHook,
	CollectionConfig,
	FilterOptions,
	Where,
} from "payload";
import { authenticated } from "@/access/authenticated";
import type { Address } from "@/payload-types";

const filterStates: FilterOptions<Address> = ({ data }) => {
	const countryId =
		typeof data?.address?.country === "string"
			? data?.address?.country
			: data?.address?.country?.id;

	if (countryId) {
		const filter: Where = {
			country: {
				equals: countryId,
			},
		};
		return filter;
	} else {
		return {};
	}
};

const filterCities: FilterOptions<Address> = ({ data }) => {
	const countryId =
		typeof data?.address?.country === "string"
			? data?.address?.country
			: data?.address?.country?.id;
	const stateId =
		typeof data?.address?.state === "string"
			? data?.address?.state
			: data?.address?.state?.id;
	if (countryId && stateId) {
		const filter: Where = {
			and: [
				{
					country: {
						equals: countryId,
					},
				},
				{
					state: {
						equals: stateId,
					},
				},
			],
		};
		return filter;
	} else if (stateId && !countryId) {
		const filter: Where = {
			state: {
				equals: stateId,
			},
		};
		return filter;
	} else if (countryId && !stateId) {
		const filter: Where = {
			country: {
				equals: countryId,
			},
		};
		return filter;
	} else {
		return {};
	}
};

const handleAddressBeforeChange: CollectionBeforeChangeHook<Address> = async ({
	data,
	req,
	operation,
	originalDoc,
}) => {
	if (operation === "create") {
		data.isDefault = true;
	}

	if (operation === "update" && data.isDefault && !originalDoc?.isDefault) {
		// If setting this address as default, unset others
		await req.payload.update({
			collection: "addresses",
			where: {
				isDefault: {
					equals: true,
				},
				id: {
					not_equals: originalDoc?.id ?? data?.id,
				},
			},
			data: {
				isDefault: false,
			},
		});
	}
};

const AddressCollection: CollectionConfig = {
	slug: "addresses",
	trash: true,
	labels: { singular: "Address", plural: "Addresses" },
	access: {
		read: authenticated,
		create: authenticated,
		update: authenticated,
		delete: authenticated,
	},
	admin: {
		useAsTitle: "name",
		group: "Settings",
		defaultColumns: [
			"name",
			"user",
			"address.line1",
			"address.postalCode",
			"address.state",
			"address.city",
			"isDefault",
		],
	},
	fields: [
		{
			type: "row",
			fields: [
				{
					name: "name",
					type: "text",
					required: true,
					admin: {
						description: "A friendly name for this address (e.g., Home, Work).",
						width: "50%",
					},
				},
				{
					name: "user",
					type: "relationship",
					relationTo: "users",
					required: true,
					admin: {
						description: "The user this address belongs to.",
						width: "50%",
					},
				},
			],
		},
		{
			type: "group",
			name: "address",
			label: "Address",
			fields: [
				{
					name: "line1",
					type: "textarea",
					required: true,
					label: "Address Line 1",
				},
				{ name: "line2", type: "textarea", label: "Address Line 2" },
				{
					type: "row",
					fields: [
						{
							name: "postalCode",
							type: "text",
							required: true,
							label: "Postal Code",
							admin: {
								width: "50%",
								description: "ZIP or postal code.",
							},
						},
						{
							name: "addressType",
							label: "Address Type",
							type: "select",
							options: [
								{ label: "Shipping", value: "shipping" },
								{ label: "Billing", value: "billing" },
								{ label: "Both", value: "both" },
							],
							defaultValue: "shipping",
							required: true,
							admin: {
								description: "The type of address.",
								width: "50%",
							},
						},
					],
				},
				{
					type: "row",
					fields: [
						{
							name: "country",
							type: "relationship",
							required: true,
							label: "Country",
							relationTo: "countries",
							admin: {
								width: "33%",
							},
						},
						{
							name: "state",
							type: "relationship",
							required: true,
							label: "State/Province",
							relationTo: "states",
							filterOptions: filterStates,
							admin: {
								width: "33%",
							},
						},
						{
							name: "city",
							type: "relationship",
							required: true,
							label: "City",
							relationTo: "cities",
							filterOptions: filterCities,
							admin: {
								width: "33%",
							},
						},
					],
				},
			],
		},
		{
			name: "isDefault",
			type: "checkbox",
			label: "Set as default address",
			defaultValue: false,
			admin: {
				position: "sidebar",
				description:
					"If checked, this address will be set as the user's default address.",
			},
		},

		{
			name: "notes",
			type: "textarea",
			label: "Notes",
			admin: {
				position: "sidebar",
				description: "Additional notes about the address.",
			},
		},
	],
	hooks: {
		beforeChange: [handleAddressBeforeChange],
	},
};

export { AddressCollection };
