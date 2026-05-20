/**
 * Razorpay Tenant Payments Plugin Types
 * Focused on Razorpay payment gateway integration for multi-tenant e-commerce
 */

/**
 * Payment Gateway Status
 */
export type PaymentGatewayStatus = 'active' | 'inactive' | 'testing';

/**
 * Razorpay Configuration for Tenants
 */
export type RazorpayConfig = {
  enabled: boolean;
  keyId: string;
  keySecret: string;
  testMode: boolean;
  webhookSecret?: string;
  status: PaymentGatewayStatus;
};

/**
 * Payment Settings for Tenants
 */
export type PaymentSettings = {
  defaultCurrency: 'INR' | 'USD' | 'EUR' | 'GBP';
  enableCOD: boolean;
  codLimit?: number;
  autoCapture: boolean;
  captureDelay: number;
};

/**
 * Complete Tenant Payment Configuration
 */
export type TenantPaymentConfig = {
  razorpayPayment?: RazorpayConfig;
  paymentSettings?: PaymentSettings;
};

/**
 * Plugin Configuration Options
 */
export interface TenantPaymentsPluginConfig {
  /** Enable detailed logging for debugging */
  enableLogging?: boolean;
  /** Logging level for payment operations */
  logLevel?: 'debug' | 'info' | 'warning' | 'error' | 'critical';
  /** Enable webhook endpoints */
  enableWebhooks?: boolean;
  /** Custom email configuration options */
  emailConfig?: {
    fromEmail?: string;
    fromName?: string;
    replyTo?: string;
  };
}

/**
 * Order Status Types
 */
export type OrderStatus =
  | 'draft'
  | 'pending_payment'
  | 'payment_failed'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

/**
 * Payment Status Types
 */
export type PaymentStatus =
  | 'created'
  | 'authorized'
  | 'captured'
  | 'failed'
  | 'cancelled'
  | 'refunded'
  | 'partial_refunded';

/**
 * Transaction Types
 */
export type TransactionType = 'payment' | 'refund' | 'adjustment';

/**
 * Supported Currencies
 */
export type SupportedCurrency = 'INR' | 'USD' | 'EUR' | 'GBP';

/**
 * Utility type for tenant context in API operations
 */
export type TenantContext = {
  tenantId: string;
  domain?: string;
  slug?: string;
};

/**
 * Log Levels for Payment Operations
 */
export type LogLevel = 'debug' | 'info' | 'warning' | 'error' | 'critical';

/**
 * Payment Gateway Response Types
 */
export type RazorpayOrderResponse = {
  id: string;
  amount: number;
  currency: string;
  status: string;
  receipt?: string;
  created_at: number;
};

export type RazorpayPaymentResponse = {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
  method: string;
  captured: boolean;
  created_at: number;
};

/**
 * Internal Plugin Types
 */
export type PaymentLogEntry = {
  level: LogLevel;
  event: string;
  message: string;
  transactionId?: string;
  gateway: 'razorpay';
  metadata?: Record<string, unknown>;
};

/**
 * Cart Item Type
 */
export type CartItem = {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  total: number;
  metadata?: Record<string, unknown>;
};

/**
 * Webhook Event Types
 */
export type RazorpayWebhookEvent =
  | 'payment.authorized'
  | 'payment.captured'
  | 'payment.failed'
  | 'order.paid'
  | 'refund.created';
