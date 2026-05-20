/**
 * POST /api/shopping-cart/add-item
 * Add item to cart or update quantity if already exists
 * Supports both authenticated users and guest sessions
 */

import type { PayloadHandler } from 'payload';
import type { ShoppingCart } from '@/payload-types';
import { getTenantFromRequest, validateProductTenant } from '../../utils/tenantResolver';
import { getCurrentUser } from '../../utils/userUtils';

// Type for cart items extracted from generated types
type CartItem = NonNullable<ShoppingCart['items']>[number];

export const addItemToCart: PayloadHandler = async (req) => {
  try {
    // Extract tenant from request host
    const tenant = await getTenantFromRequest(req);
    if (!tenant) {
      return Response.json({ success: false, error: 'Invalid tenant' }, { status: 403 });
    }

    // Check if user is authenticated
    const user = getCurrentUser(req);

    const body = await req.json?.();
    const { productId, quantity, sessionId, notes } = body || {};

    // Validate required fields
    if (!productId || !quantity) {
      return Response.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    // For guest users, sessionId is required
    if (!user && !sessionId) {
      return Response.json(
        { success: false, error: 'Session ID required for guest users' },
        { status: 400 }
      );
    }

    if (quantity <= 0) {
      return Response.json(
        { success: false, error: 'Quantity must be greater than 0' },
        { status: 400 }
      );
    }

    // Get product details
    const product = await req.payload.findByID({
      collection: 'products',
      id: productId,
    });

    if (!product) {
      return Response.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    // Validate product belongs to tenant
    if (!validateProductTenant(product, tenant)) {
      console.error(`Product ${productId} does not belong to tenant ${tenant.id}`);
      return Response.json(
        { success: false, error: 'Product not available for this tenant' },
        { status: 403 }
      );
    }

    // Check stock availability
    const inventory = product.inventory;
    if (
      inventory?.manageStock &&
      inventory?.stockQuantity !== undefined &&
      inventory?.stockQuantity !== null &&
      inventory.stockQuantity < quantity
    ) {
      return Response.json(
        {
          success: false,
          error: `Insufficient stock. Only ${inventory.stockQuantity} items available.`,
        },
        { status: 400 }
      );
    }

    // Find existing cart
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

    let cart: ShoppingCart;

    if (existingCarts.docs.length > 0 && existingCarts.docs[0]) {
      // Update existing cart
      const currentCart = existingCarts.docs[0];
      const existingItems = currentCart?.items || [];

      // Check if product already exists in cart
      const existingItemIndex = existingItems.findIndex((item) =>
        typeof item.product === 'string'
          ? item.product === productId
          : item.product?.id === productId
      );

      let updatedItems: CartItem[];
      if (existingItemIndex >= 0) {
        // Update quantity of existing item
        updatedItems = [...existingItems];
        const existingItem = updatedItems[existingItemIndex];
        if (existingItem) {
          updatedItems[existingItemIndex] = {
            ...existingItem,
            quantity: existingItem.quantity + quantity,
            notes: notes || existingItem.notes,
          };
        }
      } else {
        // Add new item to cart
        updatedItems = [
          ...existingItems,
          {
            product: productId,
            quantity,
            unitPrice: product.pricing.price,
            productSnapshot: {
              name: product.name || 'Unknown Product',
              price: product.pricing.price,
            },
            notes: notes || undefined,
          },
        ];
      }

      // Calculate total amount
      const totalAmount = updatedItems.reduce((total, item) => {
        const itemPrice = item.unitPrice || item.productSnapshot?.price || 0;
        return total + itemPrice * item.quantity;
      }, 0);

      // Update cart
      const updatedCart = await req.payload.update({
        collection: 'shopping-cart',
        id: currentCart.id,
        data: {
          items: updatedItems,
          totalAmount,
          updatedAt: new Date().toISOString(),
        },
      });

      cart = updatedCart;
    } else {
      // Create new cart
      const newItem: CartItem = {
        product: productId,
        quantity,
        unitPrice: product.pricing.price,
        productSnapshot: {
          name: product.name || 'Unknown Product',
          price: product.pricing.price,
        },
        notes: notes || undefined,
      };

      const totalAmount = product.pricing.price * quantity;

      const newCart = await req.payload.create({
        collection: 'shopping-cart',
        data: {
          ...(user && req.user?.collection === 'users' ? { user: user.id } : { sessionId }),
          status: 'active',
          items: [newItem],
          totalAmount,
          currency: 'INR',
          // Note: tenant field is auto-injected by multi-tenant plugin in main app
        },
      });

      cart = newCart;
    }

    return Response.json({
      success: true,
      cart,
      message: 'Item added to cart successfully',
    });
  } catch (error) {
    console.error('Add to cart error:', error);
    return Response.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
};
