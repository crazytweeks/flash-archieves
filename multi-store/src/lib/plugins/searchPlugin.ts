import { searchPlugin } from "@payloadcms/plugin-search";
import { beforeSyncWithSearch } from "@/search/beforeSync";

// import { beforeSyncWithSearch } from "@/search/beforeSync";
// import { searchFields } from "@/search/fieldOverrides";

const searchCMSPlugin = () => {
	if (process.env.SEEDING === "1") {
		// no-op plugin during seed to avoid tenant/transaction conflicts
		return (config: unknown) => config as any;
	}
	return searchPlugin({
		collections: ["media", "products", "items", "pages", "posts"],
		beforeSync: beforeSyncWithSearch as any,
		searchOverrides: {
			fields: ({ defaultFields }) => {
				return [...defaultFields];
			},
		},
	});
};

export { searchCMSPlugin };
