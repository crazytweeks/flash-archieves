import type { FieldHook } from "payload";
import type { Item } from "@/payload-types";

// The `user` collection has access control locked so that users are not publicly accessible
// This means that we need to populate the authors manually here to protect user privacy
// GraphQL will not return mutated user data that differs from the underlying schema
// So we use an alternative `populatedAuthors` field to populate the user data, hidden from the admin UI
export const skuFieldBeforeChange: FieldHook<Item> = async ({
	value,
	data,
}) => {
	if (!value && data?.name) {
		// Generate SKU from name if not provided
		const prefix = data.name
			.substring(0, 3)
			.toUpperCase()
			.replace(/[^A-Z0-9]/g, "");
		const timestamp = Date.now().toString().slice(-6);
		return `${prefix}${timestamp}`;
	}
	return value?.toUpperCase();
};
