import type { Where } from "payload";
import { getPayload } from "@/lib/payload";

export const getTenantFromHost = async (
	host: string,

	depth = 0,
	where: Where | null = null,
) => {
	const payload = await getPayload();

	const tenants = await payload.find({
		collection: "tenants",
		depth,
		where: where ?? {
			or: [
				{
					domain: {
						equals: host,
					},
				},
				{
					domain: {
						equals: host.replace("www.", ""),
					},
				},
				{
					slug: {
						equals: host.replace("www.", "").replace(".com", ""),
					},
				},
			],
		},
		select: {
			slug: true,
		},
		limit: 1,
	});

	const tenant = tenants?.docs[0];
	return tenant;
};
