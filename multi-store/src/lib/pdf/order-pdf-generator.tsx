/**
 * Order Invoice PDF Generator
 * Server-side PDF generation for order confirmations
 */

import { renderToBuffer } from "@react-pdf/renderer";
import type { Payload } from "payload";
import type { Order as PayloadOrder, Tenant } from "@/payload-types";
import type { CompanyInfo, Order } from "@/types/order";
import { OrderInvoiceTemplate } from "./OrderInvoiceTemplate";

/**
 * Generate PDF invoice for an order
 * @param payload Payload CMS instance
 * @param orderId Order ID to generate invoice for
 * @param companyInfo Optional company information for header
 * @returns PDF buffer ready to be saved or emailed
 */
export async function generateOrderInvoicePDF(
	payload: Payload,
	orderId: string,
	companyInfo?: CompanyInfo,
): Promise<Buffer> {
	try {
		// Fetch order data from Payload
		const orderDoc = await payload.findByID({
			collection: "orders",
			id: orderId,
		});

		if (!orderDoc) {
			throw new Error(`Order not found: ${orderId}`);
		}

		// Transform Payload document to Order type for PDF generation
		const payloadOrder = orderDoc as PayloadOrder;

		const order: Order = {
			id: payloadOrder.id,
			orderNumber: payloadOrder.orderNumber,
			status: payloadOrder.status,
			paymentStatus: payloadOrder.paymentStatus,
			customerInfo: {
				email: payloadOrder.customerInfo.email,
				name: payloadOrder.customerInfo.name,
				phone: payloadOrder.customerInfo.phone ?? undefined,
			},
			items: payloadOrder.items.map((item) => ({
				product:
					typeof item.product === "string" ? item.product : item.product.id,
				productSnapshot: {
					name: item.productSnapshot.name,
					price: item.productSnapshot.price,
					sku: item.productSnapshot.sku ?? undefined,
				},
				quantity: item.quantity,
				unitPrice: item.unitPrice,
				totalPrice: item.totalPrice,
			})),
			pricing: {
				subtotal: payloadOrder.pricing.subtotal,
				taxAmount: payloadOrder.pricing.taxAmount ?? 0,
				shippingAmount: payloadOrder.pricing.shippingAmount ?? 0,
				total: payloadOrder.pricing.total,
				currency: payloadOrder.pricing.currency,
			},
			addresses: {
				billing: {
					name: payloadOrder.addresses.billing.name,
					line1: payloadOrder.addresses.billing.line1,
					line2: payloadOrder.addresses.billing.line2 ?? undefined,
					city: payloadOrder.addresses.billing.city,
					state: payloadOrder.addresses.billing.state,
					postalCode: payloadOrder.addresses.billing.postalCode,
					country: payloadOrder.addresses.billing.country,
				},
				shipping: {
					sameAsBilling:
						payloadOrder.addresses.shipping?.sameAsBilling ?? undefined,
					name: payloadOrder.addresses.shipping?.name ?? undefined,
					line1: payloadOrder.addresses.shipping?.line1 ?? undefined,
					line2: payloadOrder.addresses.shipping?.line2 ?? undefined,
					city: payloadOrder.addresses.shipping?.city ?? undefined,
					state: payloadOrder.addresses.shipping?.state ?? undefined,
					postalCode: payloadOrder.addresses.shipping?.postalCode ?? undefined,
					country: payloadOrder.addresses.shipping?.country ?? undefined,
				},
			},
			paymentGateway: payloadOrder.paymentGateway ?? undefined,
			paymentReference: payloadOrder.paymentReference ?? undefined,
			notes: payloadOrder.notes ?? undefined,
			customerNotes: payloadOrder.customerNotes ?? undefined,
			createdAt: payloadOrder.createdAt,
			updatedAt: payloadOrder.updatedAt,
			tenant:
				typeof payloadOrder.tenant === "string"
					? payloadOrder.tenant
					: (payloadOrder.tenant?.id ?? undefined),
		};

		// Get company info from tenant settings if not provided
		let finalCompanyInfo = companyInfo;
		if (!finalCompanyInfo && order.tenant) {
			try {
				const tenantSettings = await payload.findByID({
					// biome-ignore lint/suspicious/noExplicitAny: tenant-settings not in generated types
					collection: "tenant-settings" as any,
					id: order.tenant,
				});

				if (tenantSettings) {
					// biome-ignore lint/suspicious/noExplicitAny: tenant-settings type not available
					const settingsAny = tenantSettings as any;

					finalCompanyInfo = {
						name: (settingsAny.name as string) || "Your Store",
						address: settingsAny.address as string | undefined,
						phone: settingsAny.phone as string | undefined,
						email: settingsAny.email as string | undefined,
						website: settingsAny.website as string | undefined,
						taxId: settingsAny.taxId as string | undefined,
					};
				}
			} catch (error) {
				console.error("Failed to fetch tenant settings:", error);
				// Continue with default company info
			}
		}

		// Generate PDF using React component
		const pdfBuffer = await renderToBuffer(
			<OrderInvoiceTemplate order={order} companyInfo={finalCompanyInfo} />,
		);

		return Buffer.from(pdfBuffer);
	} catch (error) {
		console.error("Failed to generate order invoice PDF:", error);
		throw new Error(
			`PDF generation failed: ${error instanceof Error ? error.message : "Unknown error"}`,
		);
	}
}

/**
 * Generate and save invoice PDF to Media collection
 * @param payload Payload CMS instance
 * @param orderId Order ID
 * @param companyInfo Optional company information
 * @returns Media document ID
 */
export async function generateAndSaveOrderInvoice(
	payload: Payload,
	orderId: string,
	companyInfo?: CompanyInfo,
): Promise<string> {
	try {
		// Generate PDF buffer
		const pdfBuffer = await generateOrderInvoicePDF(
			payload,
			orderId,
			companyInfo,
		);

		// Get order for filename
		const order = await payload.findByID({
			collection: "orders",
			id: orderId,
		});

		if (!order) {
			throw new Error(`Order not found: ${orderId}`);
		}

		// Save to Media collection
		const mediaDoc = await payload.create({
			collection: "media",
			data: {
				alt: `Invoice for order ${order.orderNumber}`,
			},
			file: {
				data: pdfBuffer,
				mimetype: "application/pdf",
				name: `invoice-${order.orderNumber}.pdf`,
				size: pdfBuffer.length,
			},
		});

		return mediaDoc.id as string;
	} catch (error) {
		console.error("Failed to generate and save order invoice:", error);
		throw new Error(
			`Invoice save failed: ${error instanceof Error ? error.message : "Unknown error"}`,
		);
	}
}

/**
 * Email order invoice to customer and admin
 * @param payload Payload CMS instance
 * @param orderId Order ID
 * @param companyInfo Optional company information
 */
export async function emailOrderInvoice(
	payload: Payload,
	orderId: string,
	companyInfo?: CompanyInfo,
): Promise<void> {
	try {
		// Generate PDF buffer
		const pdfBuffer = await generateOrderInvoicePDF(
			payload,
			orderId,
			companyInfo,
		);

		// Get order data
		const order = await payload.findByID({
			collection: "orders",
			id: orderId,
		});

		if (!order) {
			throw new Error(`Order not found: ${orderId}`);
		}

		const payloadOrder = order as PayloadOrder;

		// Get tenant ID from order
		const tenantId =
			typeof payloadOrder.tenant === "string"
				? payloadOrder.tenant
				: payloadOrder.tenant?.id;

		// Prepare admin email list
		const adminEmails: string[] = [];

		// Fetch tenant settings to get admin emails
		if (tenantId) {
			try {
				const tenant = (await payload.findByID({
					collection: "tenants",
					id: tenantId,
				})) as Tenant;

				// Add admin email if exists
				if (tenant.admin.adminEmail) {
					adminEmails.push(tenant.admin.adminEmail);
				}

				// Add notification emails if exist
				if (tenant.admin.notificationEmails?.length) {
					for (const emailObj of tenant.admin.notificationEmails) {
						if (emailObj.email) {
							adminEmails.push(emailObj.email);
						}
					}
				}
			} catch (error) {
				console.error("Failed to fetch tenant admin emails:", error);
				// Continue without admin emails - don't block customer email
			}
		}

		// Customer email HTML
		const customerEmailHTML = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #3B82F6;">Order Confirmed!</h1>
          <p>Dear ${order.customerInfo.name},</p>
          <p>Thank you for your order. Your order <strong>${order.orderNumber}</strong> has been confirmed and is being processed.</p>
          
          <div style="background: #F3F4F6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin-top: 0;">Order Summary</h2>
            <p><strong>Order Number:</strong> ${order.orderNumber}</p>
            <p><strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
            <p><strong>Total Amount:</strong> ${formatCurrency(order.pricing.total, order.pricing.currency)}</p>
          </div>
          
          <p>Please find your invoice attached to this email.</p>
          
          <p>If you have any questions, please don't hesitate to contact us.</p>
          
          <p>Best regards,<br>${companyInfo?.name || "Your Store"}</p>
        </div>
      `;

		// Admin email HTML with additional order details
		const adminEmailHTML = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #059669;">New Order Received!</h1>
          <p>A new order has been confirmed and requires your attention.</p>
          
          <div style="background: #F3F4F6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin-top: 0;">Order Details</h2>
            <p><strong>Order Number:</strong> ${order.orderNumber}</p>
            <p><strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
            <p><strong>Customer:</strong> ${order.customerInfo.name}</p>
            <p><strong>Customer Email:</strong> ${order.customerInfo.email}</p>
            <p><strong>Customer Phone:</strong> ${order.customerInfo.phone || "N/A"}</p>
            <p><strong>Total Amount:</strong> ${formatCurrency(order.pricing.total, order.pricing.currency)}</p>
            <p><strong>Payment Status:</strong> ${order.paymentStatus}</p>
            <p><strong>Order Status:</strong> ${order.status}</p>
          </div>
          
          <div style="background: #FEF3C7; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #F59E0B;">
            <p style="margin: 0;"><strong>⚠️ Action Required:</strong> Please process this order and prepare it for shipping.</p>
          </div>
          
          <p>Please find the invoice attached for your records.</p>
          
          <p style="color: #6B7280; font-size: 14px;">This is an automated notification from your store's order management system.</p>
        </div>
      `;

		// Send email to customer
		await payload.sendEmail({
			to: order.customerInfo.email,
			subject: `Order Confirmation - ${order.orderNumber}`,
			html: customerEmailHTML,
			attachments: [
				{
					filename: `invoice-${order.orderNumber}.pdf`,
					content: pdfBuffer,
					contentType: "application/pdf",
				},
			],
		});

		console.log(
			`✅ Invoice emailed to customer for order ${order.orderNumber}`,
		);

		// Send notification to admin emails
		if (adminEmails.length > 0) {
			try {
				for (const adminEmail of adminEmails) {
					await payload.sendEmail({
						to: adminEmail,
						subject: `New Order Received - ${order.orderNumber}`,
						html: adminEmailHTML,
						attachments: [
							{
								filename: `invoice-${order.orderNumber}.pdf`,
								content: pdfBuffer,
								contentType: "application/pdf",
							},
						],
					});
				}

				console.log(
					`✅ Order notification sent to ${adminEmails.length} admin email(s)`,
				);
			} catch (error) {
				console.error("Failed to send admin notification emails:", error);
				// Don't throw - admin email failure shouldn't block customer email
			}
		}
	} catch (error) {
		console.error("Failed to email order invoice:", error);
		throw new Error(
			`Email failed: ${error instanceof Error ? error.message : "Unknown error"}`,
		);
	}
}

/**
 * Format currency for email template
 */
function formatCurrency(amount: number, currency: string = "INR"): string {
	const symbol =
		{
			INR: "₹",
			USD: "$",
			EUR: "€",
			GBP: "£",
		}[currency] || currency;

	return `${symbol}${(amount / 100).toFixed(2)}`;
}
