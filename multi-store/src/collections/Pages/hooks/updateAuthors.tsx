import type { CollectionBeforeChangeHook } from "payload";
import type { Page } from "@/payload-types";

// The `user` collection has access control locked so that users are not publicly accessible
// This means that we need to populate the authors manually here to protect user privacy
// GraphQL will not return mutated user data that differs from the underlying schema
// So we use an alternative `populatedAuthors` field to populate the user data, hidden from the admin UI
export const updateAuthors: CollectionBeforeChangeHook<Page> = async ({
	data,
	originalDoc,
	req: { user },
}) => {
	const authors = originalDoc?.authors || [];

	if (user && !authors.includes(user.id)) {
		// If the current user is not already an author, add them
		authors.push(user.id);
	}

	data.authors = authors;

	return data;
};
