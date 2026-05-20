import type { CollectionConfig } from 'payload';

export const PaymentLogs: CollectionConfig = {
  slug: 'payment-logs',
  labels: {
    singular: 'Payment Log',
    plural: 'Payment Logs',
  },
  admin: {
    group: 'E-commerce',
    useAsTitle: 'event',
    defaultColumns: ['event', 'level', 'transactionId', 'gateway', 'createdAt'],
    listSearchableFields: ['event', 'transactionId', 'message'],
  },
  access: {
    read: () => true,
    create: () => true,
    update: () => true,
    delete: () => true,
  },
  fields: [
    // TODO: Add tenant relationship field when ready for full multi-tenant support
    // {
    //   name: "tenant",
    //   type: "relationship",
    //   relationTo: "tenants",
    //   required: true,
    //   admin: {
    //     position: "sidebar",
    //   },
    // },
    {
      type: 'row',
      fields: [
        {
          name: 'level',
          type: 'select',
          required: true,
          defaultValue: 'info',
          admin: {
            width: '25%',
          },
          options: [
            { label: 'Debug', value: 'debug' },
            { label: 'Info', value: 'info' },
            { label: 'Warning', value: 'warning' },
            { label: 'Error', value: 'error' },
            { label: 'Critical', value: 'critical' },
          ],
        },
        {
          name: 'event',
          type: 'text',
          required: true,
          admin: {
            width: '35%',
            description: 'Event type (e.g., payment_created, webhook_received)',
          },
        },
        {
          name: 'gateway',
          type: 'select',
          admin: {
            width: '40%',
          },
          options: [
            { label: 'Razorpay', value: 'razorpay' },
            { label: 'Stripe', value: 'stripe' },
            { label: 'PayPal', value: 'paypal' },
            { label: 'System', value: 'system' },
          ],
        },
      ],
    },
    {
      name: 'transactionId',
      type: 'text',
      label: 'Transaction ID',
      admin: {
        description: 'Associated transaction ID (internal or gateway)',
      },
    },
    {
      name: 'orderId',
      type: 'text',
      label: 'Order ID',
      admin: {
        description: 'Associated order ID',
      },
    },
    {
      name: 'message',
      type: 'textarea',
      required: true,
      admin: {
        description: 'Log message describing the event',
      },
    },
    {
      name: 'metadata',
      type: 'json',
      label: 'Event Metadata',
      admin: {
        description: 'Additional data related to the event',
      },
    },
    {
      name: 'request',
      type: 'group',
      label: 'Request Details',
      admin: {
        description: 'HTTP request details if applicable',
      },
      fields: [
        {
          name: 'method',
          type: 'text',
          label: 'HTTP Method',
        },
        {
          name: 'url',
          type: 'text',
          label: 'Request URL',
        },
        {
          name: 'headers',
          type: 'json',
          label: 'Request Headers',
        },
        {
          name: 'body',
          type: 'json',
          label: 'Request Body',
        },
        {
          name: 'userAgent',
          type: 'text',
          label: 'User Agent',
        },
        {
          name: 'ip',
          type: 'text',
          label: 'IP Address',
        },
      ],
    },
    {
      name: 'response',
      type: 'group',
      label: 'Response Details',
      admin: {
        description: 'Response details if applicable',
      },
      fields: [
        {
          name: 'statusCode',
          type: 'number',
          label: 'Status Code',
        },
        {
          name: 'headers',
          type: 'json',
          label: 'Response Headers',
        },
        {
          name: 'body',
          type: 'json',
          label: 'Response Body',
        },
        {
          name: 'duration',
          type: 'number',
          label: 'Response Time (ms)',
        },
      ],
    },
    {
      name: 'error',
      type: 'group',
      label: 'Error Details',
      admin: {
        condition: (data) => data?.level === 'error' || data?.level === 'critical',
        description: 'Error information if applicable',
      },
      fields: [
        {
          name: 'name',
          type: 'text',
          label: 'Error Name',
        },
        {
          name: 'message',
          type: 'textarea',
          label: 'Error Message',
        },
        {
          name: 'stack',
          type: 'textarea',
          label: 'Stack Trace',
        },
        {
          name: 'code',
          type: 'text',
          label: 'Error Code',
        },
      ],
    },
    {
      name: 'context',
      type: 'group',
      label: 'Context Information',
      fields: [
        {
          name: 'userId',
          type: 'text',
          label: 'User ID',
        },
        {
          name: 'sessionId',
          type: 'text',
          label: 'Session ID',
        },
        {
          name: 'userAgent',
          type: 'text',
          label: 'User Agent',
        },
        {
          name: 'referer',
          type: 'text',
          label: 'Referer URL',
        },
      ],
    },
  ],
  timestamps: true,
};
