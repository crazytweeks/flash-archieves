/**
 * POST /api/shopping-cart/verify-payment
 * Verify Razorpay payment signature
 */

import { createHmac } from 'node:crypto';
import type { PayloadHandler } from 'payload';
import { getTenantRazorpayConfig } from '../../utils/razorpayConfig';
import { getTenantFromRequest } from '../../utils/tenantResolver';

export const verifyPayment: PayloadHandler = async (req) => {
  try {
    // Extract tenant from request host
    const tenant = await getTenantFromRequest(req);
    if (!tenant) {
      return Response.json({ success: false, error: 'Invalid tenant' }, { status: 403 });
    }

    const body = await req.json?.();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body || {};

    // Validate required fields
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return Response.json(
        { success: false, error: 'Missing payment verification data' },
        { status: 400 }
      );
    }

    // Get tenant's Razorpay configuration
    const razorpayConfig = await getTenantRazorpayConfig(req.payload, tenant.id);

    if (!razorpayConfig) {
      return Response.json(
        { success: false, error: 'Payment configuration not found' },
        { status: 500 }
      );
    }

    // Verify payment signature
    const generated_signature = createHmac('sha256', razorpayConfig.keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (generated_signature !== razorpay_signature) {
      return Response.json(
        { success: false, error: 'Payment verification failed' },
        { status: 400 }
      );
    }

    // Find order by Razorpay order ID (stored in paymentReference field)
    const orders = await req.payload.find({
      collection: 'orders',
      where: {
        paymentReference: {
          equals: razorpay_order_id,
        },
      },
      limit: 1,
    });

    if (orders.docs.length === 0 || !orders.docs[0]) {
      return Response.json({ success: false, error: 'Order not found' }, { status: 404 });
    }

    const order = orders.docs[0];

    // Update order with payment details
    const updatedOrder = await req.payload.update({
      collection: 'orders',
      id: order.id,
      data: {
        status: 'confirmed',
        paymentStatus: 'captured',
      },
    });

    // Create payment transaction record
    try {
      await req.payload.create({
        collection: 'payment-transactions',
        data: {
          order: order.id,
          amount: order.pricing.total,
          currency: order.pricing.currency,
          gateway: 'razorpay',
          type: 'payment',
          status: 'captured',
          transactionId: razorpay_payment_id,
          paymentMethod: {
            type: 'card',
          },
        },
      });
    } catch (transactionError) {
      console.error('Failed to create payment transaction:', transactionError);
      // Don't fail the payment verification if transaction logging fails
    }

    return Response.json({
      success: true,
      order: updatedOrder,
      message: 'Payment verified successfully',
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Payment verification failed',
      },
      { status: 500 }
    );
  }
};
