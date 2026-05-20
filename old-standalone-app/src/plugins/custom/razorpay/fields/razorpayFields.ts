import type { Field } from 'payload';

/**
 * Razorpay Payment Gateway Configuration Fields for Tenant Collection
 * These fields should be added to the Tenants collection in the "Integrations" tab
 */
export const razorpayPaymentFields: Field[] = [
  {
    name: 'razorpayPayment',
    type: 'group',
    label: 'Razorpay Payment Gateway',
    admin: {
      description: 'Configure Razorpay payment gateway for this tenant',
    },
    fields: [
      {
        name: 'enabled',
        type: 'checkbox',
        label: 'Enable Razorpay',
        defaultValue: false,
        admin: {
          description: 'Enable Razorpay payment gateway for this tenant',
        },
      },
      {
        name: 'testMode',
        type: 'checkbox',
        label: 'Test Mode',
        defaultValue: true,
        admin: {
          condition: (_, siblingData) => siblingData.enabled,
          description: 'Use Razorpay test environment',
        },
      },
      {
        name: 'keyId',
        type: 'text',
        label: 'Key ID',
        required: false,
        admin: {
          condition: (_, siblingData) => siblingData.enabled,
          description: 'Razorpay Key ID (live or test)',
        },
      },
      {
        name: 'keySecret',
        type: 'text',
        label: 'Key Secret',
        required: false,
        admin: {
          condition: (_, siblingData) => siblingData.enabled,
          description: 'Razorpay Key Secret (will be encrypted)',
        },
      },
      {
        name: 'webhookSecret',
        type: 'text',
        label: 'Webhook Secret',
        admin: {
          condition: (_, siblingData) => siblingData.enabled,
          description: 'Webhook signature verification secret',
        },
      },
      {
        name: 'status',
        type: 'select',
        label: 'Gateway Status',
        defaultValue: 'testing',
        admin: {
          condition: (_, siblingData) => siblingData.enabled,
          width: '50%',
        },
        options: [
          { label: 'Testing', value: 'testing' },
          { label: 'Active', value: 'active' },
          { label: 'Inactive', value: 'inactive' },
        ],
      },
    ],
  },
];

/**
 * General Payment Settings Fields for Tenant Collection
 */
export const paymentSettingsFields: Field[] = [
  {
    name: 'paymentSettings',
    type: 'group',
    label: 'Payment Settings',
    fields: [
      {
        name: 'defaultCurrency',
        type: 'select',
        label: 'Default Currency',
        defaultValue: 'INR',
        required: true,
        options: [
          { label: 'Indian Rupee (₹)', value: 'INR' },
          { label: 'US Dollar ($)', value: 'USD' },
          { label: 'Euro (€)', value: 'EUR' },
          { label: 'British Pound (£)', value: 'GBP' },
        ],
      },
      {
        name: 'enableCOD',
        type: 'checkbox',
        label: 'Enable Cash on Delivery',
        defaultValue: false,
        admin: {
          description: 'Allow customers to pay cash on delivery',
        },
      },
      {
        name: 'codLimit',
        type: 'number',
        label: 'COD Limit',
        min: 0,
        admin: {
          condition: (_, siblingData) => siblingData.enableCOD,
          description: 'Maximum order amount for COD (0 for no limit)',
        },
      },
      {
        name: 'autoCapture',
        type: 'checkbox',
        label: 'Auto-capture Payments',
        defaultValue: true,
        admin: {
          description: 'Automatically capture authorized payments',
        },
      },
      {
        name: 'captureDelay',
        type: 'number',
        label: 'Capture Delay (minutes)',
        defaultValue: 0,
        min: 0,
        max: 10080, // 7 days
        admin: {
          condition: (_, siblingData) => siblingData.autoCapture,
          description: 'Delay before auto-capturing (0 for immediate)',
        },
      },
    ],
  },
];

/**
 * Combined Payment Integration Fields
 * Use this export for adding to tenant configuration
 */
export const paymentIntegrationFields: Field[] = [
  ...razorpayPaymentFields,
  ...paymentSettingsFields,
];
