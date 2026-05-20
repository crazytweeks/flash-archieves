/**
 * POST /api/shopping-cart/checkout
 * Create Razorpay order and initiate checkout
 */

import type { PaginatedDocs, PayloadHandler } from 'payload';
import type { Order, ShoppingCart } from '@/payload-types';
import { getTenantRazorpayConfig } from '../../utils/razorpayConfig';
import { getTenantFromRequest } from '../../utils/tenantResolver';
import { getCurrentUser } from '../../utils/userUtils';

// Type for cart items extracted from generated types
type CartItem = NonNullable<ShoppingCart['items']>[number];

export const checkoutCart: PayloadHandler = async (req) => {
  try {
    // Extract tenant from request host
    const tenant = await getTenantFromRequest(req);
    if (!tenant) {
      return Response.json({ success: false, error: 'Invalid tenant' }, { status: 403 });
    }

    // Check if user is authenticated
    const user = getCurrentUser(req);

    const body = await req.json?.();
    const { sessionId, customerInfo } = body || {};

    // Find cart - prioritize user cart over session cart
    let existingCarts: PaginatedDocs<ShoppingCart>;

    if (user) {
      // Authenticated user - find by user ID
      existingCarts = await req.payload.find({
        collection: 'shopping-cart',
        where: {
          user: {
            equals: user.id,
          },
          status: {
            equals: 'active',
          },
        },
        limit: 1,
      });
    } else {
      // Guest user - require sessionId
      if (!sessionId) {
        return Response.json(
          { success: false, error: 'Session ID required for guest users' },
          { status: 400 }
        );
      }

      existingCarts = await req.payload.find({
        collection: 'shopping-cart',
        where: {
          sessionId: {
            equals: sessionId,
          },
          status: {
            equals: 'active',
          },
        },
        limit: 1,
      });
    }

    if (existingCarts.docs.length === 0 || !existingCarts.docs[0]) {
      return Response.json(
        { success: false, error: 'No active cart session found' },
        { status: 404 }
      );
    }

    const cart = existingCarts.docs[0];

    if (!cart.items || cart.items.length === 0) {
      return Response.json({ success: false, error: 'Cart is empty' }, { status: 400 });
    }

    const totalAmount = cart.totalAmount || 0;

    if (totalAmount <= 0) {
      return Response.json({ success: false, error: 'Invalid cart total' }, { status: 400 });
    }

    // Get tenant's Razorpay configuration
    const razorpayConfig = await getTenantRazorpayConfig(req.payload, tenant.id);

    if (!razorpayConfig) {
      return Response.json(
        {
          success: false,
          error: 'Payment configuration not found for this tenant',
        },
        { status: 500 }
      );
    }

    // Initialize Razorpay
    const Razorpay = (await import('razorpay')).default;
    const razorpay = new Razorpay({
      key_id: razorpayConfig.keyId,
      key_secret: razorpayConfig.keySecret,
    });

    // Create Razorpay order
    // Receipt must be <= 40 characters (Razorpay requirement)
    // Use last 8 chars of cart ID + timestamp (total ~20 chars)
    const shortCartId = cart.id.slice(-8);
    const timestamp = Date.now().toString().slice(-8);
    const receipt = `c${shortCartId}${timestamp}`;

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(totalAmount * 100), // Convert to paise
      currency: cart.currency || 'INR',
      receipt: receipt,
      notes: {
        cartId: cart.id,
        tenantSlug: tenant.slug ?? 'unknown',
        sessionId: sessionId,
      },
    });

    // Create order record in database
    const orderData: Omit<Order, 'id' | 'updatedAt' | 'createdAt'> = {
      orderNumber: razorpayOrder.id,
      status: 'pending_payment',
      paymentStatus: 'created',
      customerInfo: {
        email: customerInfo?.email || cart.customerInfo?.email || 'guest@example.com',
        phone: customerInfo?.phone || cart.customerInfo?.phone || undefined,
        name: customerInfo?.name || cart.customerInfo?.name || 'Guest Customer',
      },
      tenant: tenant,
      items: cart.items.map((item: CartItem) => ({
        product: typeof item.product === 'string' ? item.product : item.product?.id || '',
        productSnapshot: {
          name: item.productSnapshot?.name || 'Unknown Product',
          price: item.productSnapshot?.price || item.unitPrice,
          sku: item.productSnapshot?.sku || undefined,
        },
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.quantity * item.unitPrice,
      })),
      pricing: {
        subtotal: totalAmount,
        taxAmount: 0,
        shippingAmount: 0,
        total: totalAmount,
        currency: cart.currency || 'INR',
      },
      addresses: {
        billing: {
          name: customerInfo?.name || cart.customerInfo?.name || 'Guest Customer',
          line1: 'Address to be provided',
          city: 'City',
          state: 'State',
          postalCode: '000000',
          country: 'India',
        },
      },
      paymentGateway: 'razorpay',
      customerNotes: customerInfo?.notes || cart.customerNotes || undefined,
      notes: `Order created from cart ${cart.id}`,
      paymentReference: razorpayOrder.id,
    };

    const order = await req.payload.create({
      collection: 'orders',
      data: orderData,
    });

    // Update cart status to converted
    await req.payload.update({
      collection: 'shopping-cart',
      id: cart.id,
      data: {
        status: 'converted',
        convertedToOrder: order.id,
      },
    });

    return Response.json({
      success: true,
      order,
      razorpayOrderId: razorpayOrder.id,
      razorpayKeyId: razorpayConfig.keyId,
      amount: totalAmount,
    });
  } catch (error) {
    console.error('Checkout error:', error);
    return Response.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
};
