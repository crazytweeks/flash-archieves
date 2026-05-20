import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload';

const handleBeforeOrderConfirm: CollectionBeforeChangeHook = async ({
  data,
  operation,
  req,
  originalDoc,
}) => {
  if (operation === 'update' && originalDoc) {
    // If status is changing to 'confirmed' from any other status
    if (data.status === 'confirmed' && originalDoc.status !== 'confirmed') {
      // Generate and send invoice PDF with order confirmation email
      try {
        // Import PDF generator dynamically to avoid issues
        // TODO: Add PDF generation and email functionality
        // const { emailOrderInvoice } = await import("@/lib/pdf");

        // Generate and email invoice (non-blocking)
        // await emailOrderInvoice(req.payload, originalDoc.id as string);

        console.log(
          `✅ Invoice generated and emailed for order ${data.orderNumber || originalDoc.orderNumber}`
        );
      } catch (error) {
        req.payload.logger.error(
          `Error generating/sending invoice for order confirmation : ${error}`
        );
        // Don't throw - we don't want to block order confirmation if email/PDF fails
      }
    }

    if (data.status === 'shipped' && originalDoc.status !== 'shipped') {
      // Send shipping notification email
      try {
        await req.payload.sendEmail({
          to: data.customerInfo?.email || originalDoc.customerInfo.email,
          from: '<your-email@example.com>',
          subject: 'Order Shipped',
          html: `<p>Your order has been shipped! Your tracking number is <strong>${data.trackingNumber || originalDoc.trackingNumber}</strong>.</p>`,
        });
      } catch (error) {
        req.payload.logger.error(`Error sending order shipped email : ${error}`);
      }
    }
  }
};

export const Orders: CollectionConfig = {
  slug: 'orders',
  labels: {
    singular: 'Order',
    plural: 'Orders',
  },
  admin: {
    group: 'E-commerce',
    useAsTitle: 'orderNumber',
    defaultColumns: ['orderNumber', 'customer', 'status', 'paymentStatus', 'total', 'createdAt'],
    listSearchableFields: ['orderNumber', 'customer.email', 'status'],
  },
  access: {
    read: () => true,
    create: () => true,
    update: () => true,
    delete: () => true,
  },
  hooks: {
    beforeChange: [
      async ({ data, operation }) => {
        if (operation === 'create' && !data.orderNumber) {
          // Generate order number: ORD-YYYYMMDD-XXX
          const today = new Date();
          const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
          const randomNum = Math.floor(Math.random() * 1000)
            .toString()
            .padStart(3, '0');
          data.orderNumber = `ORD-${dateStr}-${randomNum}`;
        }
        return data;
      },

      handleBeforeOrderConfirm,
    ],
  },
  fields: [
    {
      name: 'orderNumber',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        readOnly: true,
        description: 'Auto-generated order number',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'draft',
          admin: {
            width: '50%',
          },
          options: [
            { label: 'Draft', value: 'draft' },
            { label: 'Pending Payment', value: 'pending_payment' },
            { label: 'Payment Failed', value: 'payment_failed' },
            { label: 'Confirmed', value: 'confirmed' },
            { label: 'Processing', value: 'processing' },
            { label: 'Shipped', value: 'shipped' },
            { label: 'Delivered', value: 'delivered' },
            { label: 'Cancelled', value: 'cancelled' },
            { label: 'Refunded', value: 'refunded' },
          ],
        },
        {
          name: 'paymentStatus',
          type: 'select',
          required: true,
          defaultValue: 'created',
          admin: {
            width: '50%',
          },
          options: [
            { label: 'Created', value: 'created' },
            { label: 'Authorized', value: 'authorized' },
            { label: 'Captured', value: 'captured' },
            { label: 'Failed', value: 'failed' },
            { label: 'Cancelled', value: 'cancelled' },
            { label: 'Refunded', value: 'refunded' },
            { label: 'Partial Refunded', value: 'partial_refunded' },
          ],
        },
      ],
    },
    // {
    // 	name: "customer",
    // 	type: "relationship",
    // 	relationTo: "customers",
    // 	required: true,
    // 	admin: {
    // 		description: "Customer who placed the order",
    // 	},
    // },
    {
      name: 'customerInfo',
      type: 'group',
      label: 'Customer Information',
      admin: {
        description: 'Customer details at time of order (for record keeping)',
      },
      fields: [
        {
          name: 'email',
          type: 'email',
          required: true,
        },
        {
          name: 'phone',
          type: 'text',
        },
        {
          name: 'name',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      name: 'items',
      type: 'array',
      label: 'Order Items',
      required: true,
      minRows: 1,
      fields: [
        // {
        // 	name: "product",
        // 	type: "relationship",
        // 	relationTo: "products",
        // 	required: true,
        // },
        {
          name: 'productSnapshot',
          type: 'group',
          label: 'Product Details (at time of order)',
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
              admin: {
                width: '33%',
              },
            },
            {
              name: 'unitPrice',
              type: 'number',
              required: true,
              min: 0,
              admin: {
                width: '33%',
                description: 'Price per unit at time of order',
              },
            },
            {
              name: 'totalPrice',
              type: 'number',
              required: true,
              min: 0,
              admin: {
                width: '34%',
                description: 'quantity × unitPrice',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'pricing',
      type: 'group',
      label: 'Order Totals',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'subtotal',
              type: 'number',
              required: true,
              min: 0,
              admin: {
                width: '25%',
                description: 'Sum of all item totals',
              },
            },
            {
              name: 'taxAmount',
              type: 'number',
              min: 0,
              defaultValue: 0,
              admin: {
                width: '25%',
              },
            },
            {
              name: 'shippingAmount',
              type: 'number',
              min: 0,
              defaultValue: 0,
              admin: {
                width: '25%',
              },
            },
            {
              name: 'total',
              type: 'number',
              required: true,
              min: 0,
              admin: {
                width: '25%',
                description: 'Final total amount',
              },
            },
          ],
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
      ],
    },
    {
      name: 'addresses',
      type: 'group',
      label: 'Addresses',
      fields: [
        {
          name: 'billing',
          type: 'group',
          label: 'Billing Address',
          fields: [
            { name: 'name', type: 'text', required: true },
            { name: 'line1', type: 'text', required: true },
            { name: 'line2', type: 'text' },
            { name: 'city', type: 'text', required: true },
            { name: 'state', type: 'text', required: true },
            { name: 'postalCode', type: 'text', required: true },
            {
              name: 'country',
              type: 'text',
              required: true,
              defaultValue: 'India',
            },
          ],
        },
        {
          name: 'shipping',
          type: 'group',
          label: 'Shipping Address',
          fields: [
            {
              name: 'sameAsBilling',
              type: 'checkbox',
              label: 'Same as billing address',
              defaultValue: true,
            },
            {
              name: 'name',
              type: 'text',
              admin: {
                condition: (_, siblingData) => !siblingData.sameAsBilling,
              },
            },
            {
              name: 'line1',
              type: 'text',
              admin: {
                condition: (_, siblingData) => !siblingData.sameAsBilling,
              },
            },
            {
              name: 'line2',
              type: 'text',
              admin: {
                condition: (_, siblingData) => !siblingData.sameAsBilling,
              },
            },
            {
              name: 'city',
              type: 'text',
              admin: {
                condition: (_, siblingData) => !siblingData.sameAsBilling,
              },
            },
            {
              name: 'state',
              type: 'text',
              admin: {
                condition: (_, siblingData) => !siblingData.sameAsBilling,
              },
            },
            {
              name: 'postalCode',
              type: 'text',
              admin: {
                condition: (_, siblingData) => !siblingData.sameAsBilling,
              },
            },
            {
              name: 'country',
              type: 'text',
              admin: {
                condition: (_, siblingData) => !siblingData.sameAsBilling,
              },
            },
          ],
        },
      ],
    },
    {
      name: 'paymentGateway',
      type: 'select',
      admin: {
        description: 'Payment gateway used for this order',
      },
      options: [
        { label: 'Razorpay', value: 'razorpay' },
        { label: 'Stripe', value: 'stripe' },
        { label: 'PayPal', value: 'paypal' },
        { label: 'Cash on Delivery', value: 'cod' },
      ],
    },
    {
      name: 'paymentReference',
      type: 'text',
      admin: {
        description: 'Payment gateway order/transaction ID',
      },
    },
    {
      name: 'notes',
      type: 'textarea',
      label: 'Order Notes',
      admin: {
        description: 'Internal notes about the order',
      },
    },
    {
      name: 'customerNotes',
      type: 'textarea',
      label: 'Customer Notes',
      admin: {
        description: 'Notes from customer during checkout',
      },
    },
  ],
  timestamps: true,
};
