import type { Metadata } from "next";
import { getPayload } from "payload";
import InventoryTableClient from "@/components/InventoryTableClient";
import config from "@/payload.config";
import type { Item } from "@/payload-types";

export const metadata: Metadata = {
	title: "Inventory - Manager",
	description: "Manage inventory items and stock levels",
};

interface InventoryItem extends Item {
	currentStock?: number;
	stockStatus?: "in-stock" | "low-stock" | "out-of-stock";
	unitPrice?: number;
}

async function getInventoryData() {
	const payload = await getPayload({ config });

	try {
		// Fetch all required data
		const [items, categories, brands, warehouses, locations] =
			await Promise.all([
				payload.find({
					collection: "items",
					depth: 2,
					limit: 100,
					where: {
						_status: { equals: "published" },
					},
				}),
				payload.find({
					collection: "item-categories",
					depth: 1,
					limit: 100,
				}),
				payload.find({
					collection: "item-brands",
					depth: 1,
					limit: 100,
				}),
				payload.find({
					collection: "warehouses",
					depth: 1,
					limit: 50,
				}),
				payload.find({
					collection: "locations",
					depth: 1,
					limit: 100,
				}),
			]);

		// Transform items to include stock information
		// In a real app, you'd calculate this from stock-ledger
		const inventoryItems: InventoryItem[] = items.docs.map((item) => ({
			...item,
			currentStock: Math.floor(Math.random() * 100), // Mock data
			stockStatus:
				Math.random() > 0.7
					? "low-stock"
					: Math.random() > 0.9
						? "out-of-stock"
						: "in-stock",
			unitPrice: Math.floor(Math.random() * 200) + 10, // Mock pricing
		}));

		return {
			items: inventoryItems,
			categories: categories.docs,
			brands: brands.docs,
			warehouses: warehouses.docs,
			locations: locations.docs,
		};
	} catch (error) {
		console.error("Error fetching inventory data:", error);
		return {
			items: [],
			categories: [],
			brands: [],
			warehouses: [],
			locations: [],
		};
	}
}

export default async function InventoryPage() {
	const { items, categories, brands, warehouses, locations } =
		await getInventoryData();

	return (
		<div
			className="p-6 max-w-7xl mx-auto"
			style={{ viewTransitionName: "inventory-page" }}
		>
			{/* Header */}
			<div className="flex items-center justify-between mb-8">
				<div>
					<h1 className="text-3xl font-bold text-foreground">Inventory</h1>
					<p className="text-default-500 mt-1">
						Manage stock levels and inventory items
					</p>
				</div>
			</div>

			<InventoryTableClient
				initialItems={items}
				warehouses={warehouses}
				locations={locations}
				categories={categories}
				brands={brands}
			/>
		</div>
	);
}
