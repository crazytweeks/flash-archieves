import { getPayload } from "payload";
import payloadConfig from "@/payload.config";

export type ReadyStockFilter = {
	itemId: string;
	warehouseId?: string; // optional scope
};

const getReadyStock1 = async ({ itemId, warehouseId }: ReadyStockFilter) => {
	try {
		const payload = await getPayload({ config: payloadConfig });

		// 1) Find ready locations (optionally in a specific warehouse)
		const readyLocations = await payload.find({
			collection: "locations",
			where: {
				and: [
					{ storeType: { equals: "ready" } },
					...(warehouseId ? [{ warehouse: { equals: warehouseId } }] : []),
				],
			},
			limit: 1000,
			depth: 0,
			overrideAccess: true,
		});

		if (!readyLocations.totalDocs) return 0;
		type LocationDoc = { id: string };
		const readyLocIds = (readyLocations.docs as unknown as LocationDoc[]).map(
			(l) => String(l.id),
		);

		// 2) Get stock-ledger rows for item in those locations
		const ledger = await payload.find({
			collection: "stock-ledger",
			where: {
				and: [{ item: { equals: itemId } }, { location: { in: readyLocIds } }],
			},
			limit: 1000,
			depth: 0,
			overrideAccess: true,
		});

		// 3) Sum IN (+) and OUT (-)
		type LedgerRow = { quantity?: number; direction?: "in" | "out" };
		const total = (ledger.docs as unknown as LedgerRow[]).reduce((sum, row) => {
			const qty = Number(row.quantity ?? 0);
			const dir = row.direction;
			if (dir === "in") return sum + qty;
			if (dir === "out") return sum - qty;
			return sum;
		}, 0);

		return total;
	} catch (error) {
		console.error("Error fetching ready stock:", error);
		return 0;
	}
};

const getReadyStock = async ({ itemId, warehouseId }: ReadyStockFilter) => {
	return 1;
};

export { getReadyStock };
