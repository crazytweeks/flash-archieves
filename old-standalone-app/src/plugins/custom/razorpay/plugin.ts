import type { Config, Plugin } from 'payload';
import { Orders } from './collections/Orders';
import { PaymentLogs } from './collections/PaymentLogs';
import { PaymentTransactions } from './collections/PaymentTransactions';
import { ShoppingCart } from './collections/ShoppingCart';
import type { TenantPaymentsPluginConfig } from './types/razorpay';

/**
 * Tenant-aware Razorpay payment processing plugin for Payload CMS
 *
 * This plugin provides complete e-commerce payment functionality with:
 * - Multi-tenant Razorpay payment processing
 * - Order management with status tracking
 * - Payment transaction logging and audit trails
 * - Shopping cart functionality with persistence
 * - Tenant-specific payment gateway configurations
 *
 * @param pluginConfig Configuration options for the plugin
 * @returns Payload CMS plugin function
 */
export const tenantPaymentsPlugin = (pluginConfig: TenantPaymentsPluginConfig = {}): Plugin => {
  return (incomingConfig: Config): Config => {
    // Merge plugin configuration with defaults
    const config = {
      ...incomingConfig,
      // Store plugin config for use in collections and endpoints
      custom: {
        ...incomingConfig.custom,
        tenantPaymentsConfig: {
          enableLogging: true,
          logLevel: 'info',
          enableWebhooks: true,
          emailConfig: {
            fromEmail: 'noreply@yourstore.com',
            fromName: 'Your Store',
          },
          ...pluginConfig,
        },
      },
    };

    // Initialize collections array if it doesn't exist
    if (!config.collections) {
      config.collections = [];
    }

    // Add tenant-aware payment collections
    config.collections.push(Orders, PaymentTransactions, PaymentLogs, ShoppingCart);

    return config;
  };
};

export default tenantPaymentsPlugin;
