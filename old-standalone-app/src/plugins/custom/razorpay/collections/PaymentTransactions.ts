import type { CollectionConfig } from 'payload';

export const PaymentTransactions: CollectionConfig = {
  slug: 'payment-transactions',
  labels: {
    singular: 'Payment Transaction',
    plural: 'Payment Transactions',
  },
  admin: {
    group: 'E-commerce',
    useAsTitle: 'transactionId',
    defaultColumns: ['transactionId', 'order', 'gateway', 'type', 'status', 'amount', 'createdAt'],
    listSearchableFields: ['transactionId', 'gatewayTransactionId', 'order.orderNumber'],
  },
  access: {
    read: () => true,
    create: () => true,
    update: () => true,
    delete: () => true,
  },
  fields: [
    {
      name: 'transactionId',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'Internal transaction ID',
      },
    },
    {
      name: 'order',
      type: 'relationship',
      relationTo: 'orders',
      required: true,
      admin: {
        description: 'Associated order',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'gateway',
          type: 'select',
          required: true,
          admin: {
            width: '33%',
          },
          options: [
            { label: 'Razorpay', value: 'razorpay' },
            { label: 'Stripe', value: 'stripe' },
            { label: 'PayPal', value: 'paypal' },
          ],
        },
        {
          name: 'type',
          type: 'select',
          required: true,
          admin: {
            width: '33%',
          },
          options: [
            { label: 'Payment', value: 'payment' },
            { label: 'Refund', value: 'refund' },
            { label: 'Adjustment', value: 'adjustment' },
          ],
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'created',
          admin: {
            width: '34%',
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
    {
      name: 'gatewayTransactionId',
      type: 'text',
      label: 'Gateway Transaction ID',
      admin: {
        description: 'Transaction ID from payment gateway (e.g., Razorpay payment_id)',
      },
    },
    {
      name: 'gatewayOrderId',
      type: 'text',
      label: 'Gateway Order ID',
      admin: {
        description: 'Order ID from payment gateway (e.g., Razorpay order_id)',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'amount',
          type: 'number',
          required: true,
          min: 0,
          admin: {
            width: '50%',
            description: 'Amount in smallest currency unit (e.g., paise for INR)',
          },
        },
        {
          name: 'currency',
          type: 'select',
          required: true,
          defaultValue: 'INR',
          admin: {
            width: '50%',
          },
          options: [
            { label: 'Indian Rupee (INR)', value: 'INR' },
            { label: 'US Dollar (USD)', value: 'USD' },
            { label: 'Euro (EUR)', value: 'EUR' },
            { label: 'British Pound (GBP)', value: 'GBP' },
          ],
        },
      ],
    },
    {
      name: 'customerDetails',
      type: 'group',
      label: 'Customer Details',
      admin: {
        description: 'Customer information associated with this transaction',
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
      name: 'paymentMethod',
      type: 'group',
      label: 'Payment Method Details',
      fields: [
        {
          name: 'type',
          type: 'select',
          options: [
            { label: 'Card', value: 'card' },
            { label: 'Net Banking', value: 'netbanking' },
            { label: 'Wallet', value: 'wallet' },
            { label: 'UPI', value: 'upi' },
            { label: 'Bank Transfer', value: 'bank_transfer' },
            { label: 'Cash on Delivery', value: 'cod' },
          ],
        },
        {
          name: 'details',
          type: 'json',
          label: 'Method Details',
          admin: {
            description: 'Additional details about payment method (last4, bank, etc.)',
          },
        },
      ],
    },
    {
      name: 'gatewayResponse',
      type: 'json',
      label: 'Gateway Response',
      admin: {
        description: 'Full response from payment gateway',
        condition: (data) => !!data?.gatewayResponse,
      },
    },
    {
      name: 'errorDetails',
      type: 'group',
      label: 'Error Details',
      admin: {
        condition: (data) => data?.status === 'failed',
        description: 'Error information if transaction failed',
      },
      fields: [
        {
          name: 'code',
          type: 'text',
          label: 'Error Code',
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Error Description',
        },
        {
          name: 'source',
          type: 'text',
          label: 'Error Source',
        },
        {
          name: 'step',
          type: 'text',
          label: 'Failed Step',
        },
        {
          name: 'reason',
          type: 'text',
          label: 'Failure Reason',
        },
      ],
    },
    {
      name: 'webhookEvents',
      type: 'array',
      label: 'Webhook Events',
      admin: {
        description: 'Webhook events received for this transaction',
      },
      fields: [
        {
          name: 'event',
          type: 'text',
          required: true,
          label: 'Event Type',
        },
        {
          name: 'receivedAt',
          type: 'date',
          required: true,
          label: 'Received At',
        },
        {
          name: 'payload',
          type: 'json',
          label: 'Event Payload',
        },
        {
          name: 'processed',
          type: 'checkbox',
          defaultValue: false,
          label: 'Processed',
        },
      ],
    },
    {
      name: 'refunds',
      type: 'array',
      label: 'Refunds',
      admin: {
        condition: (data) => data?.type === 'payment',
        description: 'Refund transactions for this payment',
      },
      fields: [
        {
          name: 'refundId',
          type: 'text',
          required: true,
          label: 'Refund ID',
        },
        {
          name: 'amount',
          type: 'number',
          required: true,
          min: 0,
          label: 'Refund Amount',
        },
        {
          name: 'reason',
          type: 'text',
          label: 'Refund Reason',
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'pending',
          options: [
            { label: 'Pending', value: 'pending' },
            { label: 'Processed', value: 'processed' },
            { label: 'Failed', value: 'failed' },
          ],
        },
        {
          name: 'processedAt',
          type: 'date',
          label: 'Processed At',
        },
      ],
    },
    {
      name: 'notes',
      type: 'textarea',
      label: 'Transaction Notes',
      admin: {
        description: 'Internal notes about this transaction',
      },
    },
  ],
  timestamps: true,
};
