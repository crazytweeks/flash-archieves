import type { Field } from 'payload';

// Clean re-authored payment gateway fields (Razorpay + Stripe placeholder + General settings)
export const paymentGatewayFields: Field[] = [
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
          condition: (_: unknown, s: Record<string, unknown>) => Boolean(s.enabled),
          description: 'Use Razorpay test environment',
        },
      },
      {
        name: 'keyId',
        type: 'text',
        label: 'Key ID',
        admin: {
          condition: (_: unknown, s: Record<string, unknown>) => Boolean(s.enabled),
          description: 'Razorpay Key ID (live or test)',
        },
      },
      {
        name: 'keySecret',
        type: 'text',
        label: 'Key Secret',
        admin: {
          condition: (_: unknown, s: Record<string, unknown>) => Boolean(s.enabled),
          description: 'Razorpay Key Secret (will be encrypted)',
        },
      },
      {
        name: 'webhookSecret',
        type: 'text',
        label: 'Webhook Secret',
        admin: {
          condition: (_: unknown, s: Record<string, unknown>) => Boolean(s.enabled),
          description: 'Webhook signature verification secret',
        },
      },
      {
        name: 'status',
        type: 'select',
        label: 'Gateway Status',
        defaultValue: 'testing',
        admin: {
          condition: (_: unknown, s: Record<string, unknown>) => Boolean(s.enabled),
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
  {
    name: 'stripe',
    type: 'group',
    label: 'Stripe Configuration',
    admin: { description: 'Stripe integration (coming soon)' },
    fields: [
      {
        name: 'enabled',
        type: 'checkbox',
        label: 'Enable Stripe',
        defaultValue: false,
        admin: {
          disabled: true,
          description: 'Stripe integration will be available in future updates',
        },
      },
      {
        name: 'testMode',
        type: 'checkbox',
        label: 'Test Mode',
        defaultValue: true,
        admin: {
          condition: (_: unknown, s: Record<string, unknown>) => Boolean(s.enabled),
          disabled: true,
        },
      },
      {
        name: 'publishableKey',
        type: 'text',
        label: 'Publishable Key',
        admin: {
          condition: (_: unknown, s: Record<string, unknown>) => Boolean(s.enabled),
          disabled: true,
        },
      },
      {
        name: 'secretKey',
        type: 'text',
        label: 'Secret Key',
        admin: {
          condition: (_: unknown, s: Record<string, unknown>) => Boolean(s.enabled),
          disabled: true,
        },
      },
      {
        name: 'webhookSecret',
        type: 'text',
        label: 'Webhook Secret',
        admin: {
          condition: (_: unknown, s: Record<string, unknown>) => Boolean(s.enabled),
          disabled: true,
        },
      },
    ],
  },
  {
    name: 'general',
    type: 'group',
    label: 'General Payment Settings',
    fields: [
      {
        name: 'defaultCurrency',
        type: 'select',
        label: 'Default Currency',
        defaultValue: 'INR',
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
        admin: { description: 'Allow customers to pay cash on delivery' },
      },
      {
        name: 'codLimit',
        type: 'number',
        label: 'COD Limit',
        min: 0,
        admin: {
          condition: (_: unknown, s: Record<string, unknown>) => Boolean(s.enableCOD),
          description: 'Maximum order amount for COD (0 for no limit)',
        },
      },
      {
        name: 'autoCapture',
        type: 'checkbox',
        label: 'Auto-capture Payments',
        defaultValue: true,
        admin: { description: 'Automatically capture authorized payments' },
      },
      {
        name: 'captureDelay',
        type: 'number',
        label: 'Capture Delay (minutes)',
        defaultValue: 0,
        min: 0,
        max: 10080,
        admin: {
          condition: (_: unknown, s: Record<string, unknown>) => Boolean(s.autoCapture),
          description: 'Delay before auto-capturing (0 for immediate)',
        },
      },
    ],
  },
];

/**
 * Email Configuration Fields for Tenant Collection
 */
export const emailConfigFields: Field[] = [
  {
    name: 'emailSettings',
    type: 'group',
    label: 'Email Configuration',
    admin: {
      description: 'Configure email settings for this tenant',
    },
    fields: [
      {
        name: 'enabled',
        type: 'checkbox',
        label: 'Enable Email',
        defaultValue: false,
        admin: {
          description: 'Enable email functionality for this tenant',
        },
      },
      {
        name: 'provider',
        type: 'select',
        label: 'Email Provider',
        defaultValue: 'smtp',
        admin: {
          condition: (_, siblingData) => siblingData.enabled,
          width: '50%',
        },
        options: [
          { label: 'SMTP', value: 'smtp' },
          { label: 'SendGrid', value: 'sendgrid' },
          { label: 'Mailgun', value: 'mailgun' },
          { label: 'AWS SES', value: 'ses' },
        ],
      },
      {
        name: 'fromEmail',
        type: 'email',
        label: 'From Email',
        admin: {
          condition: (_, siblingData) => siblingData.enabled,
          width: '50%',
        },
      },
      {
        name: 'fromName',
        type: 'text',
        label: 'From Name',
        admin: {
          condition: (_, siblingData) => siblingData.enabled,
        },
      },

      // SMTP Settings
      {
        name: 'smtp',
        type: 'group',
        label: 'SMTP Settings',
        admin: {
          condition: (_, siblingData) => siblingData.enabled && siblingData.provider === 'smtp',
        },
        fields: [
          {
            name: 'host',
            type: 'text',
            label: 'SMTP Host',
            required: false,
          },
          {
            name: 'port',
            type: 'number',
            label: 'SMTP Port',
            defaultValue: 587,
          },
          {
            name: 'secure',
            type: 'checkbox',
            label: 'Use SSL/TLS',
            defaultValue: true,
          },
          {
            name: 'username',
            type: 'text',
            label: 'Username',
          },
          {
            name: 'password',
            type: 'text',
            label: 'Password',
            admin: {
              description: 'Will be encrypted',
            },
          },
        ],
      },

      // API Keys for other providers
      {
        name: 'apiKeys',
        type: 'group',
        label: 'API Configuration',
        admin: {
          condition: (_, siblingData) => siblingData.enabled && siblingData.provider !== 'smtp',
        },
        fields: [
          {
            name: 'apiKey',
            type: 'text',
            label: 'API Key',
            admin: {
              description: 'API key for email service (will be encrypted)',
            },
          },
          {
            name: 'apiSecret',
            type: 'text',
            label: 'API Secret',
            admin: {
              condition: (_, siblingData) =>
                siblingData.provider === 'mailgun' || siblingData.provider === 'ses',
            },
          },
          {
            name: 'region',
            type: 'text',
            label: 'AWS Region',
            defaultValue: 'us-east-1',
            admin: {
              condition: (_, siblingData) => siblingData.provider === 'ses',
            },
          },
        ],
      },
    ],
  },
];

/**
 * Analytics and Integration Fields for Tenant Collection
 */
export const analyticsFields: Field[] = [
  {
    name: 'analytics',
    type: 'group',
    label: 'Analytics & Tracking',
    admin: {
      description: 'Configure analytics and tracking services',
    },
    fields: [
      {
        name: 'googleAnalytics',
        type: 'group',
        label: 'Google Analytics',
        fields: [
          {
            name: 'enabled',
            type: 'checkbox',
            label: 'Enable Google Analytics',
            defaultValue: false,
          },
          {
            name: 'measurementId',
            type: 'text',
            label: 'Measurement ID (GA4)',
            admin: {
              condition: (_, siblingData) => siblingData.enabled,
              description: 'Format: G-XXXXXXXXXX',
            },
          },
        ],
      },
      {
        name: 'facebookPixel',
        type: 'group',
        label: 'Facebook Pixel',
        fields: [
          {
            name: 'enabled',
            type: 'checkbox',
            label: 'Enable Facebook Pixel',
            defaultValue: false,
          },
          {
            name: 'pixelId',
            type: 'text',
            label: 'Pixel ID',
            admin: {
              condition: (_, siblingData) => siblingData.enabled,
            },
          },
        ],
      },
    ],
  },
];

/**
 * Complete Integration Fields
 * Combine all integration fields into one array
 */
export const integrationFields: Field[] = [
  ...paymentGatewayFields,
  ...emailConfigFields,
  ...analyticsFields,
];
