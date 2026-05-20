/**
 * POST /api/shopping-cart/clear
 * Clear all items from cart
 * Supports both authenticated users and guest sessions
 */

import type { PayloadHandler } from 'payload';
import { getCurrentUser } from '../../utils/userUtils';

export const clearCart: PayloadHandler = async (req) => {
  try {
    // Check if user is authenticated
    const user = getCurrentUser(req);

    const body = await req.json?.();
    const { sessionId } = body || {};

    // For guest users, sessionId is required
    if (!user && !sessionId) {
      return Response.json(
        { success: false, error: 'Session ID required for guest users' },
        { status: 400 }
      );
    }

    // Find existing cart - user-based or session-based
    const existingCarts = await req.payload.find({
      collection: 'shopping-cart',
      where: user
        ? {
            user: {
              equals: user.id,
            },
            status: {
              equals: 'active',
            },
          }
        : {
            sessionId: {
              equals: sessionId,
            },
            status: {
              equals: 'active',
            },
          },
      limit: 1,
    });

    if (existingCarts.docs.length === 0 || !existingCarts.docs[0]) {
      return Response.json({ success: false, error: 'Cart not found' }, { status: 404 });
    }

    const cart = existingCarts.docs[0];

    // Clear all items
    const updatedCart = await req.payload.update({
      collection: 'shopping-cart',
      id: cart.id,
      data: {
        items: [],
        totalAmount: 0,
        updatedAt: new Date().toISOString(),
      },
    });

    return Response.json({
      success: true,
      cart: updatedCart,
      message: 'Cart cleared successfully',
    });
  } catch (error) {
    console.error('Clear cart error:', error);
    return Response.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
};
