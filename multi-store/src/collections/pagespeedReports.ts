import type { CollectionConfig } from "payload";

export const PagespeedReports: CollectionConfig = {
	slug: "pagespeed-reports",
	trash: true,
	labels: { singular: "Pagespeed Report", plural: "Pagespeed Reports" },
	fields: [],
	upload: {
		disableLocalStorage: true,
	},
};
