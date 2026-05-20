import { unstable_cache } from "next/cache";

// import payload from "payload";

interface GetMenuOptions {
	key: string;
	tenantId: string | number;
	draft?: boolean;
}

const fetchMenu = async ({ key, tenantId, draft }: GetMenuOptions) => {
	// const res = await payload.find({
	// 	collection: "menus",
	// 	where: {
	// 		and: [{ key: { equals: key } }, { tenant: { equals: tenantId } }],
	// 	},
	// 	depth: 0,
	// 	draft: draft ?? false,
	// 	limit: 1,
	// });
	// return res.docs[0] || null;

	return null;
};

export const getMenu = ({ key, tenantId, draft }: GetMenuOptions) => {
	const tag = `menu_${key}_${tenantId}`;
	return unstable_cache(() => fetchMenu({ key, tenantId, draft }), [tag], {
		tags: [tag],
	})();
};
