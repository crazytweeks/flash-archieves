import type { CollectionConfig } from "payload";
import type { PurchaseOrder } from "../../payload-types";
import { anyone } from "@/access/anyone";
import { authenticated } from "@/access/authenticated";

export const GoodsReceipts: CollectionConfig = {
	slug: "goods-receipts",
	labels: { singular: "Goods Receipt", plural: "Goods Receipts" },
	admin: {
		useAsTitle: "grnNumber",
		group: "Purchasing",
		defaultColumns: [
			"grnNumber",
			"po",
			"warehouse",
			"receivedDate",
			"updatedAt",
		],
	},
	access: {
		read: anyone,
		create: authenticated,
		update: authenticated,
		delete: authenticated,
	},
	fields: [
		{
			name: "grnNumber",
			type: "text",
			required: true,
			unique: true,
			hooks: { beforeChange: [({ value }) => value?.toUpperCase?.() ?? value] },
		},
		{
			name: "po",
			type: "relationship",
			relationTo: "purchase-orders",
			required: true,
		},
		{
			name: "warehouse",
			type: "relationship",
			relationTo: "warehouses",
			required: true,
		},
		{
			name: "receivedDate",
			type: "date",
			required: true,
			defaultValue: () => new Date(),
		},
		{
			name: "lines",
			type: "array",
			required: true,
			minRows: 1,
			labels: { singular: "Line", plural: "Lines" },
			fields: [
				{
					name: "poLineIndex",
					type: "number",
					min: 0,
					admin: {
						readOnly: false,
					},
				},
				{
					name: "item",
					type: "relationship",
					relationTo: "items",
					required: true,
				},
				{ name: "location", type: "relationship", relationTo: "locations" },
				{ name: "quantity", type: "number", required: true, min: 0 },
				{ name: "uom", type: "relationship", relationTo: "units-of-measure" },
				{ name: "batch", type: "text" },
				{ name: "serial", type: "text" },
			],
		},
		{ name: "notes", type: "textarea" },
	],
	hooks: {
		beforeValidate: [
			async ({ data, req }) => {
				try {
					if (!data) return data;
					type EditableLine = {
						item?: string | number;
						poLineIndex?: number;
					};
					type EditableGRN = { po?: string | number; lines?: EditableLine[] };
					const grn = data as EditableGRN;
					const poId = grn.po;
					if (!poId || !Array.isArray(grn.lines)) return data;
					const po = await req.payload.findByID({
						collection: "purchase-orders",
						id: poId,
					});
					const poLines = Array.isArray((po as PurchaseOrder).lines)
						? ((po as PurchaseOrder).lines as PurchaseOrder["lines"])
						: [];
					grn.lines = grn.lines.map((ln) => {
						if (ln?.poLineIndex == null && ln?.item) {
							const idx = poLines.findIndex(
								(pl) => String(pl.item) === String(ln.item),
							);
							if (idx >= 0) return { ...ln, poLineIndex: idx } as EditableLine;
						}
						if (
							typeof ln?.poLineIndex === "number" &&
							(ln.poLineIndex < 0 || ln.poLineIndex >= poLines.length)
						) {
							throw new Error(
								`GRN line references invalid PO line index ${ln.poLineIndex}`,
							);
						}
						return ln;
					});
				} catch (e) {
					req.payload.logger.error(`GRN beforeValidate failed: ${String(e)}`);
				}
				return data;
			},
		],
		afterChange: [
			async ({ req, doc, operation }) => {
				if (operation !== "create") return;
				try {
					type GRNLine = {
						item?: string | number;
						location?: string | number;
						quantity?: number;
						uom?: string | number;
						batch?: string;
						serial?: string;
						poLineIndex?: number;
					};
					type GRNDoc = {
						id?: string;
						grnNumber?: string;
						po?: string | number;
						warehouse?: string | number;
						lines?: GRNLine[];
					};
					const grn = (doc as unknown as GRNDoc) ?? {};
					const lines = Array.isArray(grn.lines) ? grn.lines : [];
					for (const line of lines) {
						// 1) Write stock ledger IN entry
						if (
							line.item &&
							grn.warehouse &&
							typeof line.quantity === "number"
						) {
							await req.payload.create({
								collection: "stock-ledger",
								data: {
									date: new Date().toISOString(),
									item: String(line.item),
									warehouse: String(grn.warehouse),
									location:
										line.location !== undefined && line.location !== null
											? String(line.location)
											: undefined,
									quantity: line.quantity,
									uom:
										line.uom !== undefined && line.uom !== null
											? String(line.uom)
											: undefined,
									direction: "in",
									source: "grn",
									sourceRef: grn.grnNumber,
									batch: line.batch,
									serial: line.serial,
								},
							});
						}

						// 2) If linked to a PO, update its line received/remaining and overall status
						const poId = grn.po;
						if (poId != null && typeof line.poLineIndex === "number") {
							const po = await req.payload.findByID({
								collection: "purchase-orders",
								id: poId,
							});
							type POStatus = "open" | "partial" | "closed" | "cancelled";
							const idx = line.poLineIndex as number;
							const poDoc = po as PurchaseOrder;
							const poLines: PurchaseOrder["lines"] = Array.isArray(poDoc.lines)
								? [...poDoc.lines]
								: [];
							if (poLines[idx]) {
								const target = { ...poLines[idx] };
								const ordered = Number(target.quantity ?? 0);
								const alreadyReceived = Number(target.receivedQuantity ?? 0);
								const toAdd = Number(line.quantity ?? 0);
								const newReceived = Math.min(ordered, alreadyReceived + toAdd);
								const remaining = Math.max(0, ordered - newReceived);
								poLines[idx] = {
									...target,
									receivedQuantity: newReceived,
									remainingQuantity: remaining,
								};

								// Derive PO status
								let status: POStatus = (poDoc.status as POStatus) ?? "open";
								const allZero = poLines.every(
									(l) => Number(l.remainingQuantity ?? l.quantity ?? 0) === 0,
								);
								const anyPartial = poLines.some(
									(l) =>
										Number(l.receivedQuantity ?? 0) > 0 &&
										Number(l.remainingQuantity ?? l.quantity ?? 0) > 0,
								);
								if (allZero) status = "closed";
								else if (anyPartial) status = "partial";

								const updated: {
									lines: PurchaseOrder["lines"];
									status: POStatus;
								} = {
									lines: poLines,
									status,
								};
								await req.payload.update({
									collection: "purchase-orders",
									id: poId,
									data: updated,
								});
							}
						}
					}
				} catch (e) {
					req.payload.logger.error(
						`Failed to process GRN hooks for ${String((doc as { id?: string }).id)}: ${String(e)}`,
					);
				}
			},
		],
	},
};
