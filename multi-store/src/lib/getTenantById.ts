import { getPayload } from "payload";
import payloadConfig from "@/payload.config";

const getTenantById = async (id: string | number | undefined | null) => {
	if (!id) return null;

	const payload = await getPayload({ config: payloadConfig });

	const { docs } = await payload.find({
		collection: "tenants",
		where: { id: { equals: id } },
		limit: 1,
	});

	return docs?.[0];
};

export { getTenantById };
