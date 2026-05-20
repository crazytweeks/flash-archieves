import type { CollectionConfig } from 'payload';
import {
  addItemToCart,
  checkoutCart,
  clearCart,
  getCurrentCart,
  migrateGuestCart,
  removeItemFromCart,
  updateCartItem,
  verifyPayment,
} from './endpoints';

export const ShoppingCart: CollectionConfig = {
  slug: 'shopping-cart',
  labels: {
    singular: 'Shopping Cart',
    plural: 'Shopping Carts',
  },
  admin: {
    group: 'E-commerce',
    useAsTitle: 'id',
    defaultColumns: ['customer', 'itemsCount', 'totalAmount', 'status', 'updatedAt'],
    listSearchableFields: ['customer.email', 'sessionId'],
  },
  access: {
    read: () => true,
    create: () => true,
    update: () => true,
    delete: () => true,
  },
  hooks: {
    beforeChange: [
      async ({ data }) => {
        if (data.items && Array.isArray(data.items)) {
          // Calculate totals
          let itemsCount = 0;
          let totalAmount = 0;

          for (const item of data.items) {
            itemsCount += item.quantity || 0;
            totalAmount += (item.quantity || 0) * (item.unitPrice || 0);
          }

          data.itemsCount = itemsCount;
          data.totalAmount = totalAmount;

          // Update last activity
          data.lastActivity = new Date();

          // Auto-expire old carts (7 days)
          const expiryDate = new Date();
          expiryDate.setDate(expiryDate.getDate() + 7);
          data.expiresAt = expiryDate;
        }

        return data;
      },
    ],
  },
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      index: true,
      admin: {
        description: 'Authenticated user who owns this cart',
      },
    },
    {
      name: 'sessionId',
      type: 'text',
      index: true,
      admin: {
        condition: (_, { user }) => !user,
        description: 'Session ID for guest users (auto-generated)',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'active',
          admin: {
            width: '33%',
          },
          options: [
            { label: 'Active', value: 'active' },
            { label: 'Abandoned', value: 'abandoned' },
            { label: 'Converted', value: 'converted' },
            { label: 'Expired', value: 'expired' },
          ],
        },
        {
          name: 'itemsCount',
          type: 'number',
          defaultValue: 0,
          admin: {
            width: '33%',
            readOnly: true,
            description: 'Auto-calculated total items',
          },
        },
        {
          name: 'totalAmount',
          type: 'number',
          defaultValue: 0,
          admin: {
            width: '34%',
            readOnly: true,
            description: 'Auto-calculated total amount',
          },
        },
      ],
    },
    {
      name: 'items',
      type: 'array',
      label: 'Cart Items',
      fields: [
        {
          name: 'product',
          type: 'relationship',
          relationTo: 'products',
          required: true,
        },
        {
          name: 'productSnapshot',
          type: 'group',
          label: 'Product Info (at time of add)',
          fields: [
            {
              name: 'name',
              type: 'text',
              required: true,
            },
            {
              name: 'price',
              type: 'number',
              required: true,
              min: 0,
            },
            {
              name: 'sku',
              type: 'text',
            },
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'quantity',
              type: 'number',
              required: true,
              min: 1,
              defaultValue: 1,
              admin: {
                width: '50%',
              },
            },
            {
              name: 'unitPrice',
              type: 'number',
              required: true,
              min: 0,
              admin: {
                width: '50%',
                description: 'Price per unit when added to cart',
              },
            },
          ],
        },
        {
          name: 'addedAt',
          type: 'date',
          defaultValue: () => new Date(),
          admin: {
            readOnly: true,
            description: 'When this item was added to cart',
          },
        },
        {
          name: 'notes',
          type: 'text',
          label: 'Item Notes',
          admin: {
            description: 'Customer notes for this item (size, color, etc.)',
          },
        },
      ],
    },
    {
      name: 'customerInfo',
      type: 'group',
      label: 'Customer Information',
      admin: {
        description: 'Guest customer info or cached customer details',
      },
      fields: [
        {
          name: 'email',
          type: 'email',
        },
        {
          name: 'phone',
          type: 'text',
        },
        {
          name: 'name',
          type: 'text',
        },
      ],
    },
    {
      name: 'couponCode',
      type: 'text',
      label: 'Applied Coupon',
      admin: {
        description: 'Coupon code applied to this cart',
      },
    },
    {
      name: 'discountAmount',
      type: 'number',
      defaultValue: 0,
      min: 0,
      admin: {
        description: 'Discount amount from applied coupon',
      },
    },
    {
      name: 'shippingEstimate',
      type: 'number',
      defaultValue: 0,
      min: 0,
      admin: {
        description: 'Estimated shipping cost',
      },
    },
    {
      name: 'taxEstimate',
      type: 'number',
      defaultValue: 0,
      min: 0,
      admin: {
        description: 'Estimated tax amount',
      },
    },
    {
      name: 'currency',
      type: 'select',
      required: true,
      defaultValue: 'INR',
      options: [
        { label: 'Indian Rupee (₹)', value: 'INR' },
        { label: 'US Dollar ($)', value: 'USD' },
        { label: 'Euro (€)', value: 'EUR' },
        { label: 'British Pound (£)', value: 'GBP' },
      ],
    },
    {
      name: 'lastActivity',
      type: 'date',
      admin: {
        readOnly: true,
        description: 'Last time cart was modified',
      },
    },
    {
      name: 'expiresAt',
      type: 'date',
      admin: {
        readOnly: true,
        description: 'When this cart expires',
      },
    },
    {
      name: 'convertedToOrder',
      type: 'relationship',
      relationTo: 'orders',
      admin: {
        readOnly: true,
        description: 'Order created from this cart',
      },
    },
    {
      name: 'userAgent',
      type: 'text',
      admin: {
        description: 'Browser/device info for analytics',
      },
    },
    {
      name: 'ipAddress',
      type: 'text',
      admin: {
        description: 'IP address for fraud prevention',
      },
    },
    {
      name: 'customerNotes',
      type: 'textarea',
      label: 'Cart Notes',
      admin: {
        description: 'Internal notes about this cart',
      },
    },
  ],
  timestamps: true,
  endpoints: [
    {
      path: '/current',
      method: 'get',
      handler: getCurrentCart,
    },
    {
      path: '/add-item',
      method: 'post',
      handler: addItemToCart,
    },
    {
      path: '/remove-item',
      method: 'post',
      handler: removeItemFromCart,
    },
    {
      path: '/update-item',
      method: 'post',
      handler: updateCartItem,
    },
    {
      path: '/clear',
      method: 'post',
      handler: clearCart,
    },
    {
      path: '/checkout',
      method: 'post',
      handler: checkoutCart,
    },
    {
      path: '/verify-payment',
      method: 'post',
      handler: verifyPayment,
    },
    {
      path: '/migrate-guest-cart',
      method: 'post',
      handler: migrateGuestCart,
    },
  ],
};
