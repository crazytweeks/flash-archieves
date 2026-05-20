/**
 * POST /api/shopping-cart/remove-item
 * Remove item from cart
 */

import type { PayloadHandler } from 'payload';

export const removeItemFromCart: PayloadHandler = async (req) => {
  try {
    const body = await req.json?.();
    const { itemId, sessionId } = body || {};

    // Validate required fields
    if (!itemId || !sessionId) {
      return Response.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    // Find existing cart
    const existingCarts = await req.payload.find({
      collection: 'shopping-cart',
      where: {
        sessionId: {
          equals: sessionId,
        },
      },
      limit: 1,
    });

    if (existingCarts.docs.length === 0 || !existingCarts.docs[0]) {
      return Response.json({ success: false, error: 'Cart not found' }, { status: 404 });
    }

    const cart = existingCarts.docs[0];
    const existingItems = cart?.items || [];

    // Remove the item
    const updatedItems = existingItems.filter((item) => item.id !== itemId);

    if (updatedItems.length === existingItems.length) {
      return Response.json({ success: false, error: 'Item not found in cart' }, { status: 404 });
    }

    // Calculate new total amount
    const totalAmount = updatedItems.reduce((total, item) => {
      const itemPrice = item.unitPrice || item.productSnapshot?.price || 0;
      return total + itemPrice * item.quantity;
    }, 0);

    // Update cart
    const updatedCart = await req.payload.update({
      collection: 'shopping-cart',
      id: cart.id,
      data: {
        items: updatedItems,
        totalAmount,
        updatedAt: new Date().toISOString(),
      },
    });

    return Response.json({
      success: true,
      cart: updatedCart,
      message: 'Item removed from cart successfully',
    });
  } catch (error) {
    console.error('Remove from cart error:', error);
    return Response.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
};
