/**
 * POST /api/shopping-cart/update-item
 * Update item quantity in cart
 * Supports both authenticated users and guest sessions
 */

import type { PayloadHandler } from 'payload';
import type { ShoppingCart } from '@/payload-types';
import { getCurrentUser } from '../../utils/userUtils';

// Type for cart items extracted from generated types
type CartItem = NonNullable<ShoppingCart['items']>[number];

export const updateCartItem: PayloadHandler = async (req) => {
  try {
    // Check if user is authenticated
    const user = getCurrentUser(req);

    const body = await req.json?.();
    const { itemId, quantity, sessionId } = body || {};

    // Validate required fields
    if (!itemId || quantity === undefined) {
      return Response.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    // For guest users, sessionId is required
    if (!user && !sessionId) {
      return Response.json(
        { success: false, error: 'Session ID required for guest users' },
        { status: 400 }
      );
    }

    if (quantity < 0) {
      return Response.json(
        { success: false, error: 'Quantity cannot be negative' },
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
    const existingItems = cart?.items || [];

    // Find and update the item
    const itemIndex = existingItems.findIndex((item) => item.id === itemId);

    if (itemIndex === -1) {
      return Response.json({ success: false, error: 'Item not found in cart' }, { status: 404 });
    }

    let updatedItems: CartItem[];

    if (quantity === 0) {
      // Remove item if quantity is 0
      updatedItems = existingItems.filter((item) => item.id !== itemId);
    } else {
      // Update quantity
      updatedItems = [...existingItems];
      const itemToUpdate = updatedItems[itemIndex];
      if (itemToUpdate) {
        updatedItems[itemIndex] = {
          ...itemToUpdate,
          quantity: quantity,
        };
      }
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
      message: quantity === 0 ? 'Item removed from cart' : 'Cart updated successfully',
    });
  } catch (error) {
    console.error('Update cart error:', error);
    return Response.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
};
