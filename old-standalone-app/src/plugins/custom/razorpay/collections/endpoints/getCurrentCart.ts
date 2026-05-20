/**
 * GET /api/shopping-cart/current
 * Get active cart by user ID (authenticated) or session ID (guest)
 */

import type { PaginatedDocs, PayloadHandler, PayloadRequest } from 'payload';
import type { ShoppingCart } from '@/payload-types';
import { getTenantFromRequest } from '../../utils/tenantResolver';
import { getCurrentUser } from '../../utils/userUtils';

const createEmptyCart = async (req: PayloadRequest): Promise<ShoppingCart> => {
  try {
    const payload = req.payload;
    const sessionId = typeof req.query?.sessionId === 'string' ? req.query.sessionId : undefined;

    if (!req.user && !sessionId) {
      throw new Error('Cannot create cart: no user or session ID provided');
    }

    const cart = await payload.create({
      collection: 'shopping-cart',
      data: {
        status: 'active',
        currency: 'INR',
        user: req.user?.collection === 'users' ? req.user.id : undefined,
        sessionId: sessionId || undefined,
      },
    });

    return cart;
  } catch (error) {
    console.error('Error creating empty cart:', error);
    throw error;
  }
};

export const getCurrentCart: PayloadHandler = async (req) => {
  try {
    // Extract tenant from request host
    const tenant = await getTenantFromRequest(req);
    if (!tenant) {
      return Response.json({ success: false, error: 'Invalid tenant' }, { status: 403 });
    }

    // Check if user is authenticated
    const user = getCurrentUser(req);

    let carts: PaginatedDocs<ShoppingCart>;

    if (user) {
      // Authenticated user - find by user ID
      carts = await req.payload.find({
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
      // Guest user - find by session ID
      const sessionId = req.query?.sessionId;

      if (!sessionId) {
        return Response.json(
          { success: false, error: 'Session ID is required for guest users' },
          { status: 400 }
        );
      }

      carts = await req.payload.find({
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

      // If no cart found, create a new one
      if (carts.docs.length === 0) {
        const newCart = await createEmptyCart(req);
        return Response.json({ success: true, cart: newCart });
      }
    }

    return Response.json({
      success: true,
      cart: carts.docs[0],
    });
  } catch (error) {
    console.error('Get cart error:', error);
    return Response.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
};
