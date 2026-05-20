/**
 * POST /api/shopping-cart/migrate-guest-cart
 * Migrate guest cart to authenticated user cart
 * Supports merge/replace/keep strategies
 */

import type { PayloadHandler } from 'payload';
import type { ShoppingCart } from '@/payload-types';
import { getTenantFromRequest } from '../../utils/tenantResolver';
import { getCurrentUser } from '../../utils/userUtils';

type CartItem = NonNullable<ShoppingCart['items']>[number];

type MergeStrategy = 'merge' | 'replace_with_guest' | 'keep_user';

export const migrateGuestCart: PayloadHandler = async (req) => {
  try {
    // Extract tenant from request host
    const tenant = await getTenantFromRequest(req);
    if (!tenant) {
      return Response.json({ success: false, error: 'Invalid tenant' }, { status: 403 });
    }

    // Check if user is authenticated
    const user = getCurrentUser(req);
    if (!user) {
      return Response.json({ success: false, error: 'User not authenticated' }, { status: 401 });
    }

    const body = (await req.json?.()) as { guestSessionId?: string; strategy?: MergeStrategy };
    const { guestSessionId, strategy = 'merge' } = body || {};

    if (!guestSessionId) {
      return Response.json({ success: false, error: 'Guest session ID required' }, { status: 400 });
    }

    // Find guest cart
    const guestCarts = await req.payload.find({
      collection: 'shopping-cart',
      where: {
        sessionId: {
          equals: guestSessionId,
        },
        status: {
          equals: 'active',
        },
      },
      limit: 1,
    });

    const guestCart = guestCarts.docs[0];

    if (!guestCart || !guestCart.items || guestCart.items.length === 0) {
      // No guest cart or empty - just return success
      return Response.json({
        success: true,
        message: 'No guest cart to migrate',
        cart: null,
      });
    }

    // Find existing user cart
    const userCarts = await req.payload.find({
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

    const userCart = userCarts.docs[0];

    let finalCart: ShoppingCart;

    if (!userCart) {
      // No existing user cart - convert guest cart to user cart
      const updatedCart = await req.payload.update({
        collection: 'shopping-cart',
        id: guestCart.id,
        data: {
          user: user.id,
          sessionId: undefined, // Remove sessionId when converting to user cart
        },
      });

      finalCart = updatedCart;
    } else {
      // User already has a cart - apply strategy
      switch (strategy) {
        case 'replace_with_guest': {
          // Replace user cart items with guest cart items
          const updatedCart = await req.payload.update({
            collection: 'shopping-cart',
            id: userCart.id,
            data: {
              items: guestCart.items,
            },
          });

          // Delete guest cart
          await req.payload.delete({
            collection: 'shopping-cart',
            id: guestCart.id,
          });

          finalCart = updatedCart;
          break;
        }

        case 'keep_user': {
          // Keep user cart, delete guest cart
          await req.payload.delete({
            collection: 'shopping-cart',
            id: guestCart.id,
          });

          finalCart = userCart;
          break;
        }
        default: {
          // Merge carts - combine items
          const existingItems = userCart.items || [];
          const guestItems = guestCart.items || [];

          // Create a map of existing items by product ID
          const itemsMap = new Map<string, CartItem>();

          for (const item of existingItems) {
            const productId = typeof item.product === 'string' ? item.product : item.product?.id;
            if (productId) {
              itemsMap.set(productId, item);
            }
          }

          // Merge guest items
          for (const guestItem of guestItems) {
            const productId =
              typeof guestItem.product === 'string' ? guestItem.product : guestItem.product?.id;

            if (productId) {
              const existingItem = itemsMap.get(productId);
              if (existingItem) {
                // Product exists - add quantities
                existingItem.quantity += guestItem.quantity;
              } else {
                // New product - add to map
                itemsMap.set(productId, guestItem);
              }
            }
          }

          // Convert map back to array
          const mergedItems = Array.from(itemsMap.values());

          // Update user cart with merged items
          const updatedCart = await req.payload.update({
            collection: 'shopping-cart',
            id: userCart.id,
            data: {
              items: mergedItems,
            },
          });

          // Delete guest cart
          await req.payload.delete({
            collection: 'shopping-cart',
            id: guestCart.id,
          });

          finalCart = updatedCart;
          break;
        }
      }
    }

    return Response.json({
      success: true,
      message: 'Cart migrated successfully',
      cart: finalCart,
      strategy: strategy,
    });
  } catch (error) {
    console.error('Cart migration error:', error);
    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      },
      { status: 500 }
    );
  }
};
