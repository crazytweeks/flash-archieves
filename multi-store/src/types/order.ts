/**
 * Order Type Definitions for PDF Generation
 * Based on Orders collection schema in razorpay plugin
 */

export interface OrderAddress {
	name: string;
	line1: string;
	line2?: string;
	city: string;
	state: string;
	postalCode: string;
	country: string;
}

export interface ShippingAddress extends Partial<OrderAddress> {
	sameAsBilling?: boolean;
}

export interface OrderCustomerInfo {
	email: string;
	phone?: string;
	name: string;
}

export interface OrderProductSnapshot {
	name: string;
	price: number;
	sku?: string;
}

export interface OrderItem {
	product: string; // Product ID
	productSnapshot: OrderProductSnapshot;
	quantity: number;
	unitPrice: number; // in cents/paise
	totalPrice: number; // in cents/paise
	id?: string;
}

export interface OrderPricing {
	subtotal: number; // in cents/paise
	taxAmount: number; // in cents/paise
	shippingAmount: number; // in cents/paise
	total: number; // in cents/paise
	currency: "INR" | "USD" | "EUR" | "GBP";
}

export interface OrderAddresses {
	billing: OrderAddress;
	shipping: ShippingAddress;
}

export interface Order {
	id: string;
	orderNumber: string;
	status:
		| "draft"
		| "pending_payment"
		| "payment_failed"
		| "confirmed"
		| "processing"
		| "shipped"
		| "delivered"
		| "cancelled"
		| "refunded";
	paymentStatus:
		| "created"
		| "authorized"
		| "captured"
		| "failed"
		| "cancelled"
		| "refunded"
		| "partial_refunded";
	customerInfo: OrderCustomerInfo;
	items: OrderItem[];
	pricing: OrderPricing;
	addresses: OrderAddresses;
	paymentGateway?: "razorpay" | "stripe" | "paypal" | "cod";
	paymentReference?: string;
	notes?: string;
	customerNotes?: string;
	createdAt: string;
	updatedAt: string;
	tenant?: string; // Multi-tenant support
}

export interface CompanyInfo {
	name: string;
	address?: string;
	phone?: string;
	email?: string;
	website?: string;
	taxId?: string;
	logo?: string;
}
