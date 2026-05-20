import type { Item, Product } from "@/payload-types";
import type { CollectionBeforeChangeHook, Payload } from "payload";

const getItem = async (payload: Payload, itemId: string | Item) => {
	if (typeof itemId === "object") return itemId;

	return await payload.findByID({
		collection: "items",
		id: itemId,
	});
};

const handleProductBeforeChange: CollectionBeforeChangeHook<Product> = async ({
	data,
	req,
}) => {
	if (data.item) {
		const item = await getItem(req.payload, data.item);

		if (data.useItemFields && data.item) {
			data.name = item.name;
		}
	}
};

export { handleProductBeforeChange };
