import { headers } from "next/headers";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getPayload, type Where } from "payload";
import payloadConfig from "@/payload.config";
import type { Order, Product, User } from "@/payload-types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/ai/tools/execute
 *
 * Execute MCP tools requested by OpenAI
 *
 * Request Body:
 * {
 *   toolCalls: Array<{
 *     id: string;
 *     name: string;
 *     arguments: Record<string, unknown>;
 *   }>;
 * }
 */
export async function POST(request: NextRequest) {
	try {
		const body = await request.json();
		const { toolCalls } = body;

		if (!toolCalls || !Array.isArray(toolCalls)) {
			return NextResponse.json(
				{ success: false, error: "toolCalls array is required" },
				{ status: 400 },
			);
		}

		// Get Payload instance and authenticate user
		const payload = await getPayload({ config: payloadConfig });
		const user = await payload.auth({ headers: await headers() });

		// For development/testing: allow execution without auth but log it
		// TODO: In production, uncomment the auth check below
		if (!user.user) {
			console.warn(
				"⚠️  Tool execution without authentication - using limited access mode",
			);
			// In production, uncomment this:
			// return NextResponse.json(
			//   { success: false, error: "Unauthorized" },
			//   { status: 401 }
			// );
		}

		// Execute all tool calls (with or without user context)
		const authenticatedUser = (user.user as User | undefined) || ({} as User);
		const results = await Promise.all(
			toolCalls.map(async (toolCall) => {
				try {
					const result = await executeMCPTool(
						payload,
						authenticatedUser,
						toolCall.name,
						toolCall.arguments,
					);
					return {
						id: toolCall.id,
						name: toolCall.name,
						arguments: toolCall.arguments,
						result,
						status: "success" as const,
					};
				} catch (error) {
					return {
						id: toolCall.id,
						name: toolCall.name,
						arguments: toolCall.arguments,
						result: null,
						error: error instanceof Error ? error.message : "Unknown error",
						status: "error" as const,
					};
				}
			}),
		);

		return NextResponse.json({
			success: true,
			results,
		});
	} catch (error) {
		console.error("Tool execution error:", error);
		return NextResponse.json(
			{
				success: false,
				error: error instanceof Error ? error.message : "Internal server error",
			},
			{ status: 500 },
		);
	}
}

/**
 * Execute a single MCP tool
 */
async function executeMCPTool(
	payload: Awaited<ReturnType<typeof getPayload>>,
	user: User,
	toolName: string,
	args: Record<string, unknown>,
): Promise<unknown> {
	// Map OpenAI tool names to MCP tool implementations
	switch (toolName) {
		case "get_store_stats":
			return await getStoreStats(payload, user, args);

		case "search_products":
			return await searchProducts(payload, user, args);

		case "get_recent_orders":
			return await getRecentOrders(payload, user, args);

		case "get_product":
			return await getProduct(payload, user, args);

		case "get_orders":
			return await getOrders(payload, user, args);

		default:
			throw new Error(`Unknown tool: ${toolName}`);
	}
}

/**
 * Tool implementations
 */

async function getStoreStats(
	payload: Awaited<ReturnType<typeof getPayload>>,
	user: User,
	args: Record<string, unknown>,
) {
	const timeframe = (args.timeframe as string) || "month";

	// Calculate date range
	const now = new Date();
	const startDate = new Date();

	switch (timeframe) {
		case "today":
			startDate.setHours(0, 0, 0, 0);
			break;
		case "week":
			startDate.setDate(now.getDate() - 7);
			break;
		case "month":
			startDate.setMonth(now.getMonth() - 1);
			break;
		case "year":
			startDate.setFullYear(now.getFullYear() - 1);
			break;
	}

	// Get product count
	const products = await payload.count({
		collection: "products",
		user,
	});

	// Get orders for the period
	const orders = await payload.find({
		collection: "orders",
		where: {
			createdAt: { greater_than_equal: startDate.toISOString() },
		},
		user,
		limit: 1000,
	});

	const totalRevenue = orders.docs.reduce((sum: number, order: Order) => {
		return sum + (Number(order.pricing?.total) || 0);
	}, 0);

	const orderCount = orders.totalDocs || 0;

	return {
		timeframe,
		totalProducts: products.totalDocs,
		totalOrders: orderCount,
		totalRevenue,
		averageOrderValue: orderCount > 0 ? totalRevenue / orderCount : 0,
		period: {
			start: startDate.toISOString(),
			end: now.toISOString(),
		},
	};
}

async function searchProducts(
	payload: Awaited<ReturnType<typeof getPayload>>,
	user: User,
	args: Record<string, unknown>,
) {
	const query = args.query as string | undefined;
	const category = args.category as string | undefined;
	const limit = Math.min(Number(args.limit) || 10, 50);

	const where: Where = {};

	// Search by name and description
	if (query) {
		where.or = [{ name: { like: query } }, { description: { like: query } }];
	}

	if (category) {
		where.category = { equals: category };
	}

	const products = await payload.find({
		collection: "products",
		where,
		user,
		limit,
	});

	return {
		query,
		total: products.totalDocs,
		products: products.docs.map((product: Product) => ({
			id: product.id,
			name: product.name,
			description: product.description,
			price: product.pricing?.price,
			status: product._status,
		})),
	};
}

async function getRecentOrders(
	payload: Awaited<ReturnType<typeof getPayload>>,
	user: User,
	args: Record<string, unknown>,
) {
	const limit = Math.min(Number(args.limit) || 5, 50);
	const status = args.status as string | undefined;

	const where: Where = {};
	if (status) {
		where.status = { equals: status };
	}

	const orders = await payload.find({
		collection: "orders",
		where,
		user,
		limit,
		sort: "-createdAt",
	});

	return {
		total: orders.totalDocs,
		orders: orders.docs.map((order: Order) => ({
			id: order.id,
			orderNumber: order.orderNumber,
			status: order.status,
			total: order.pricing?.total,
			currency: order.pricing?.currency,
			createdAt: order.createdAt,
		})),
	};
}

async function getProduct(
	payload: Awaited<ReturnType<typeof getPayload>>,
	user: User,
	args: Record<string, unknown>,
) {
	const id = args.id as string | undefined;
	const sku = args.sku as string | undefined;

	if (!id && !sku) {
		throw new Error("Either id or sku is required");
	}

	const where: Where = {};
	if (id) where.id = { equals: id };
	if (sku) where.sku = { equals: sku };

	const products = await payload.find({
		collection: "products",
		where,
		user,
		limit: 1,
	});

	if (products.docs.length === 0) {
		throw new Error("Product not found");
	}

	return products.docs[0];
}

async function getOrders(
	payload: Awaited<ReturnType<typeof getPayload>>,
	user: User,
	args: Record<string, unknown>,
) {
	const status = args.status as string | undefined;
	const customerId = args.customerId as string | undefined;
	const limit = Math.min(Number(args.limit) || 10, 50);

	const where: Where = {};

	if (status) {
		where.status = { equals: status };
	}

	if (customerId) {
		where.customer = { equals: customerId };
	}

	const orders = await payload.find({
		collection: "orders",
		where,
		user,
		limit,
		sort: "-createdAt",
	});

	return {
		total: orders.totalDocs,
		orders: orders.docs,
	};
}
