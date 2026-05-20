import { tenantsArrayField } from "@payloadcms/plugin-multi-tenant/fields";
import type { CollectionConfig } from "payload";
import { ensureUniqueUsername } from "./hooks/ensureUniqueUsername";

const defaultTenantArrayField = tenantsArrayField({
	tenantsArrayFieldName: "tenants",
	tenantsArrayTenantFieldName: "tenant",
	tenantsCollectionSlug: "tenants",
	arrayFieldAccess: {
		update: ({ req }) => {
			const u = req.user;
			if (!u) return false;
			if (u.role?.includes("super-admin")) return true;

			return false;
		},
		create: ({ req }) => {
			const u = req.user;
			if (!u) return false;
			if (u.role?.includes("super-admin")) return true;
			return false;
		},
	},
	tenantFieldAccess: {
		update: ({ req }) => {
			const u = req.user;
			if (!u) return false;
			if (u.role?.includes("super-admin")) return true;

			return false;
		},
		create: ({ req }) => {
			const u = req.user;
			if (!u) return false;
			if (u.role?.includes("super-admin")) return true;
			return false;
		},
	},
	rowFields: [
		{
			name: "roles",
			type: "select",
			defaultValue: ["tenant-viewer"],
			hasMany: true,
			options: ["tenant-admin", "tenant-viewer", "tenant-editor"],
			required: true,
			access: {
				update: ({ req }) => {
					const u = req.user;
					if (!u) return false;
					if (u.role?.includes("super-admin")) return true;
					return false;
				},
				create: ({ req }) => {
					const u = req.user;
					if (!u) return false;
					if (u.role?.includes("super-admin")) return true;
					return false;
				},
			},
			admin: {
				description:
					"User roles for this tenant. Only 'super-admin' users can modify.",
			},
		},
	],
});

export const UsersCollection: CollectionConfig = {
	slug: "users",
	dbName: "users",
	trash: true,
	labels: {
		singular: "User",
		plural: "Users",
	},
	admin: {
		useAsTitle: "name",
		defaultColumns: [
			"name",
			"image",
			"email",
			"username",
			"role",
			"tenants",
			"banned",
			"updatedAt",
		],
	},
	custom: {
		listOrder: 1,
	},
	access: {
		update: ({ req, id }) => {
			const u = req.user as unknown as
				| { id?: string; role?: string }
				| undefined;
			if (!u) return false;
			if (u.role === "admin" || u.role === "super-admin") return true;
			return u.id === id;
		},
	},
	auth: {
		loginWithUsername: {
			allowEmailLogin: true,
			requireEmail: true,
			requireUsername: true,
		},
	},
	endpoints: [
		{
			path: "/me",
			method: "get",
			handler: async (req) => {
				// Return current authenticated user
				if (!req.user) {
					return Response.json({ error: "Unauthorized" }, { status: 401 });
				}

				try {
					const user = await req.payload.findByID({
						collection: "users",
						id: req.user.id,
						depth: 2,
					});

					return Response.json({ success: true, user });
				} catch (error) {
					console.error("Error fetching user:", error);
					return Response.json(
						{ success: false, error: "Failed to fetch user" },
						{ status: 500 },
					);
				}
			},
		},
		{
			path: "/me",
			method: "patch",
			handler: async (req) => {
				// Update current authenticated user
				if (!req.user) {
					return Response.json({ error: "Unauthorized" }, { status: 401 });
				}

				try {
					// Read body stream and parse JSON
					let data: Record<string, unknown> = {};

					if (req.body) {
						const reader = req.body.getReader();
						const chunks: Uint8Array[] = [];
						let done = false;

						while (!done) {
							const { value, done: readerDone } = await reader.read();
							if (value) chunks.push(value);
							done = readerDone;
						}

						const bodyText = new TextDecoder().decode(
							new Uint8Array(chunks.flatMap((chunk) => Array.from(chunk))),
						);
						data = JSON.parse(bodyText);
					}

					// Only allow updating specific fields
					const allowedFields = ["name", "username", "profile", "preferences"];
					const updateData: Record<string, unknown> = {};

					for (const field of allowedFields) {
						if (field in data) {
							updateData[field] = data[field];
						}
					}

					const user = await req.payload.update({
						collection: "users",
						id: req.user.id,
						data: updateData,
					});

					return Response.json({ success: true, user });
				} catch (error) {
					console.error("Error updating user:", error);
					return Response.json(
						{ success: false, error: "Failed to update user" },
						{ status: 500 },
					);
				}
			},
		},
		{
			path: "/me/orders",
			method: "get",
			handler: async (req) => {
				// Fetch user's orders
				if (!req.user) {
					return Response.json({ error: "Unauthorized" }, { status: 401 });
				}

				try {
					// Find orders where customerInfo.email matches user's email
					const orders = await req.payload.find({
						collection: "orders",
						where: {
							"customerInfo.email": {
								equals: req.user.email,
							},
						},
						depth: 2,
						sort: "-createdAt",
						limit: 50,
					});

					return Response.json({
						success: true,
						orders: orders.docs,
						totalDocs: orders.totalDocs,
						hasNextPage: orders.hasNextPage,
					});
				} catch (error) {
					console.error("Error fetching orders:", error);
					return Response.json(
						{ success: false, error: "Failed to fetch orders" },
						{ status: 500 },
					);
				}
			},
		},
		{
			path: "/me/transactions",
			method: "get",
			handler: async (req) => {
				// Fetch user's payment transactions
				if (!req.user) {
					return Response.json({ error: "Unauthorized" }, { status: 401 });
				}

				try {
					// First get user's orders
					const orders = await req.payload.find({
						collection: "orders",
						where: {
							"customerInfo.email": {
								equals: req.user.email,
							},
						},
						limit: 1000,
						pagination: false,
					});

					const orderIds = orders.docs.map((order) => order.id);

					if (orderIds.length === 0) {
						return Response.json({
							success: true,
							transactions: [],
							totalDocs: 0,
						});
					}

					// Get transactions for these orders
					const transactions = await req.payload.find({
						collection: "payment-transactions",
						where: {
							order: {
								in: orderIds,
							},
						},
						depth: 2,
						sort: "-createdAt",
						limit: 100,
					});

					return Response.json({
						success: true,
						transactions: transactions.docs,
						totalDocs: transactions.totalDocs,
						hasNextPage: transactions.hasNextPage,
					});
				} catch (error) {
					console.error("Error fetching transactions:", error);
					return Response.json(
						{ success: false, error: "Failed to fetch transactions" },
						{ status: 500 },
					);
				}
			},
		},
	],
	fields: [
		{
			name: "username",
			type: "text",
			hooks: {
				beforeValidate: [ensureUniqueUsername],
			},
			index: true,
		},
		// Basic profile settings (extendable in UI)
		{
			name: "profile",
			type: "group",
			admin: {
				description: "User profile details",
			},
			fields: [
				{
					name: "phone",
					type: "text",
					label: "Phone",
				},
			],
		},
		// Preferences and notification settings
		{
			name: "preferences",
			type: "group",
			admin: {
				position: "sidebar",
				description: "User preferences",
			},
			fields: [
				{
					name: "locale",
					type: "text",
					label: "Locale",
					defaultValue: "en",
				},
				{
					name: "timezone",
					type: "text",
					label: "Timezone",
				},
				{
					name: "theme",
					type: "select",
					label: "Theme",
					defaultValue: "system",
					options: [
						{ label: "System", value: "system" },
						{ label: "Light", value: "light" },
						{ label: "Dark", value: "dark" },
					],
				},
				{
					name: "emailMarketing",
					type: "checkbox",
					label: "Receive marketing emails",
					defaultValue: false,
				},
				{
					name: "productUpdates",
					type: "checkbox",
					label: "Product updates",
					defaultValue: true,
				},
			],
		},

		{
			...defaultTenantArrayField,
			admin: {
				...(defaultTenantArrayField?.admin || {}),
				position: "sidebar",
			},
		},

		{
			name: "addresses",
			type: "join",
			collection: "addresses",
			hasMany: true,
			on: "user",
		},
	],
};
