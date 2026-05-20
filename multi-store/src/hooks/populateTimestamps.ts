import type { CollectionBeforeChangeHook } from "payload";
import type { Page } from "@/payload-types";

export const populateCreatedAt: CollectionBeforeChangeHook<Page> = ({
	data,
	operation,
}) => {
	if (operation === "create" || operation === "update") {
		if (data && !data.createdAt) {
			const now = new Date();
			return {
				...data,
				createdAt: now,
			};
		}
	}

	return data;
};

export const populateUpdatedAt: CollectionBeforeChangeHook<Page> = ({
	data,
	operation,
}) => {
	if (operation === "update") {
		if (data) {
			const now = new Date();
			return {
				...data,
				updatedAt: now,
			};
		}
	}

	return data;
};
