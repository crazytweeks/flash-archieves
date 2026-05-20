import { z } from "zod";

/**
 * Shop Tools Schemas
 *
 * Input/output schemas for all shop-related MCP tools
 */

// ============================================================================
// Get Product
// ============================================================================

export const GetProductInputSchema = z.object({
	tenantId: z.string().describe("Tenant ID"),
	productId: z.string().describe("Product ID"),
});

export const GetProductOutputSchema = z.object({
	id: z.string(),
	name: z.string(),
	description: z.string().optional(),
	price: z.number(),
	currency: z.string(),
	stockQuantity: z.number(),
	isActive: z.boolean(),
	category: z.string().optional(),
	images: z.array(z.string()).optional(),
	createdAt: z.string(),
	updatedAt: z.string(),
});

export type GetProductInput = z.infer<typeof GetProductInputSchema>;
export type GetProductOutput = z.infer<typeof GetProductOutputSchema>;

// ============================================================================
// Get Orders
// ============================================================================

export const GetOrdersInputSchema = z.object({
	tenantId: z.string().describe("Tenant ID"),
	status: z
		.enum(["pending", "processing", "completed", "cancelled"])
		.optional()
		.describe("Filter by order status"),
	limit: z
		.number()
		.min(1)
		.max(100)
		.default(10)
		.describe("Number of orders to retrieve"),
	page: z.number().min(1).default(1).describe("Page number for pagination"),
	customerId: z.string().optional().describe("Filter by customer ID"),
	startDate: z.string().optional().describe("Filter from this date"),
	endDate: z.string().optional().describe("Filter until this date"),
});

export const GetOrdersOutputSchema = z.object({
	orders: z.array(
		z.object({
			id: z.string(),
			orderNumber: z.string(),
			status: z.enum(["pending", "processing", "completed", "cancelled"]),
			total: z.number(),
			currency: z.string(),
			customerName: z.string(),
			customerEmail: z.string(),
			itemsCount: z.number(),
			createdAt: z.string(),
			updatedAt: z.string(),
		}),
	),
	pagination: z.object({
		currentPage: z.number(),
		totalPages: z.number(),
		totalCount: z.number(),
		hasNextPage: z.boolean(),
		hasPrevPage: z.boolean(),
	}),
});

export type GetOrdersInput = z.infer<typeof GetOrdersInputSchema>;
export type GetOrdersOutput = z.infer<typeof GetOrdersOutputSchema>;

// ============================================================================
// Update Order Status
// ============================================================================

export const UpdateOrderStatusInputSchema = z.object({
	tenantId: z.string().describe("Tenant ID"),
	orderId: z.string().describe("Order ID"),
	status: z
		.enum(["pending", "processing", "completed", "cancelled"])
		.describe("New order status"),
	notes: z.string().optional().describe("Optional notes for the status change"),
});

export const UpdateOrderStatusOutputSchema = z.object({
	success: z.boolean(),
	orderId: z.string(),
	previousStatus: z.string(),
	newStatus: z.string(),
	updatedAt: z.string(),
});

export type UpdateOrderStatusInput = z.infer<
	typeof UpdateOrderStatusInputSchema
>;
export type UpdateOrderStatusOutput = z.infer<
	typeof UpdateOrderStatusOutputSchema
>;

// ============================================================================
// Search Products
// ============================================================================

export const SearchProductsInputSchema = z.object({
	tenantId: z.string().describe("Tenant ID"),
	query: z.string().describe("Search query"),
	category: z.string().optional().describe("Filter by category slug"),
	minPrice: z.number().optional().describe("Minimum price filter"),
	maxPrice: z.number().optional().describe("Maximum price filter"),
	inStock: z.boolean().optional().describe("Only show products in stock"),
	limit: z.number().min(1).max(100).default(20).describe("Number of results"),
	page: z.number().min(1).default(1).describe("Page number"),
});

export const SearchProductsOutputSchema = z.object({
	products: z.array(
		z.object({
			id: z.string(),
			name: z.string(),
			description: z.string().optional(),
			price: z.number(),
			currency: z.string(),
			stockQuantity: z.number(),
			category: z.string().optional(),
			imageUrl: z.string().optional(),
		}),
	),
	pagination: z.object({
		currentPage: z.number(),
		totalPages: z.number(),
		totalCount: z.number(),
		hasNextPage: z.boolean(),
		hasPrevPage: z.boolean(),
	}),
	searchQuery: z.string(),
});

export type SearchProductsInput = z.infer<typeof SearchProductsInputSchema>;
export type SearchProductsOutput = z.infer<typeof SearchProductsOutputSchema>;

// ============================================================================
// Get Product Inventory
// ============================================================================

export const GetProductInventoryInputSchema = z.object({
	tenantId: z.string().describe("Tenant ID"),
	productId: z.string().describe("Product ID"),
});

export const GetProductInventoryOutputSchema = z.object({
	productId: z.string(),
	productName: z.string(),
	stockQuantity: z.number(),
	reservedQuantity: z.number(),
	availableQuantity: z.number(),
	lowStockThreshold: z.number().optional(),
	isLowStock: z.boolean(),
	lastRestocked: z.string().optional(),
});

export type GetProductInventoryInput = z.infer<
	typeof GetProductInventoryInputSchema
>;
export type GetProductInventoryOutput = z.infer<
	typeof GetProductInventoryOutputSchema
>;

// ============================================================================
// Get Order Details
// ============================================================================

export const GetOrderDetailsInputSchema = z.object({
	tenantId: z.string().describe("Tenant ID"),
	orderId: z.string().describe("Order ID"),
});

export const GetOrderDetailsOutputSchema = z.object({
	id: z.string(),
	orderNumber: z.string(),
	status: z.enum(["pending", "processing", "completed", "cancelled"]),
	customer: z.object({
		id: z.string(),
		name: z.string(),
		email: z.string(),
		phone: z.string().optional(),
	}),
	items: z.array(
		z.object({
			productId: z.string(),
			productName: z.string(),
			quantity: z.number(),
			unitPrice: z.number(),
			total: z.number(),
		}),
	),
	subtotal: z.number(),
	tax: z.number(),
	shipping: z.number(),
	total: z.number(),
	currency: z.string(),
	shippingAddress: z
		.object({
			street: z.string(),
			city: z.string(),
			state: z.string(),
			postalCode: z.string(),
			country: z.string(),
		})
		.optional(),
	paymentMethod: z.string().optional(),
	paymentStatus: z.enum(["pending", "paid", "failed", "refunded"]).optional(),
	createdAt: z.string(),
	updatedAt: z.string(),
});

export type GetOrderDetailsInput = z.infer<typeof GetOrderDetailsInputSchema>;
export type GetOrderDetailsOutput = z.infer<typeof GetOrderDetailsOutputSchema>;
