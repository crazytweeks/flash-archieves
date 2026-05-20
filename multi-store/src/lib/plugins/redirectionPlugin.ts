import { redirectsPlugin } from "@payloadcms/plugin-redirects";

// import { revalidateRedirects } from "@/hooks/revalidateRedirects";

const redirectsCMSPlugin = () =>
	redirectsPlugin({
		collections: ["pages", "posts"],
		overrides: {
			fields: (args) => {
				const fields = args.defaultFields.map((field) => {
					if ("name" in field && field.name === "from") {
						return {
							...field,
							admin: {
								...field.admin,
								description:
									"You will need to rebuild the website when changing this field.",
							},
						};
					}
					return field;
				});

				return fields as typeof args.defaultFields;
			},

			hooks: {
				// afterChange: [revalidateRedirects],
			},
		},
	});

export { redirectsCMSPlugin };
