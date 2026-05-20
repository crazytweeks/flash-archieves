import type { Payload } from 'payload';
import type { Tenant } from '@/payload-types';
import type {
  PaymentLogEntry,
  PaymentSettings,
  RazorpayConfig,
  TenantContext,
} from '../types/razorpay';

type PayloadRequest = {
  headers?: Record<string, string>;
  query?: Record<string, string>;
  body?: Record<string, unknown>;
  params?: Record<string, string>;
};

/**
 * Get tenant configuration by tenant ID
 */
export async function getTenantConfig(payload: Payload, tenantId: string): Promise<Tenant | null> {
  try {
    const tenant = await payload.findByID({
      collection: 'tenants',
      id: tenantId,
      depth: 0,
    });

    return tenant;
  } catch (error) {
    console.error('Error fetching tenant config:', error, tenantId);
    return null;
  }
}

/**
 * Get tenant configuration by slug
 */
export async function getTenantConfigBySlug(
  payload: Payload,
  slug: string
): Promise<Tenant | null> {
  try {
    const result = await payload.find({
      collection: 'tenants',
      where: {
        slug: {
          equals: slug,
        },
      },
      limit: 1,
      depth: 0,
    });

    return result.docs[0] || null;
  } catch (error) {
    console.error('Error fetching tenant config by slug:', error);
    return null;
  }
}

/**
 * Get tenant configuration by domain
 */
export async function getTenantConfigByDomain(
  payload: Payload,
  domain: string
): Promise<Tenant | null> {
  try {
    const result = await payload.find({
      collection: 'tenants',
      where: {
        domain: {
          equals: domain,
        },
      },
      limit: 1,
      depth: 0,
    });

    return result.docs[0] || null;
  } catch (error) {
    console.error('Error fetching tenant config by domain:', error);
    return null;
  }
}

/**
 * Extract tenant context from request
 */
export function extractTenantContext(req: PayloadRequest): TenantContext | null {
  // Try to get tenant info from various sources
  const tenantId = req.headers?.['x-tenant-id'] || req.query?.tenant;
  const domain = req.headers?.host || req.headers?.['x-forwarded-host'];
  const slug = req.params?.slug || req.query?.slug;

  if (!tenantId) {
    return null;
  }

  if (!tenantId && !domain && !slug) {
    return null;
  }

  return {
    tenantId: tenantId,
    domain: domain,
    slug: slug,
  };
}

/**
 * Get Razorpay configuration for a tenant
 */
export async function getTenantRazorpayConfig(
  payload: Payload,
  tenantId: string
): Promise<RazorpayConfig | null> {
  const tenant = await getTenantConfig(payload, tenantId);

  const razorpayPayment = tenant?.integrations?.razorpayPayment;
  if (!razorpayPayment?.keyId || !razorpayPayment?.keySecret) {
    return null;
  }

  // Map Tenant fields to RazorpayConfig structure
  const config: RazorpayConfig = {
    enabled: typeof tenant?.isActive === 'boolean' ? tenant?.isActive : true,
    keyId: razorpayPayment.keyId,
    keySecret: razorpayPayment.keySecret,
    testMode: false, // Can be extended later
    status: tenant?.isActive
      ? razorpayPayment?.enabled === true
        ? 'active'
        : 'inactive'
      : 'inactive',
  };

  return config;
}

/**
 * Get payment settings for a tenant
 */
export async function getTenantPaymentSettings(
  payload: Payload,
  tenantId: string
): Promise<PaymentSettings | null> {
  const tenant = await getTenantConfig(payload, tenantId);

  if (!tenant) {
    return null;
  }

  // Map Tenant fields to PaymentSettings structure
  const settings: PaymentSettings = {
    defaultCurrency: tenant?.integrations?.paymentSettings?.defaultCurrency || 'INR',
    enableCOD: false, // Can be extended later
    autoCapture: true,
    captureDelay: 0,
  };

  return settings;
}

/**
 * Validate tenant payment configuration
 */
export async function validateTenantPaymentConfig(
  payload: Payload,
  tenantId: string
): Promise<{
  isValid: boolean;
  errors: string[];
  warnings: string[];
}> {
  const errors: string[] = [];
  const warnings: string[] = [];

  try {
    const tenant = await getTenantConfig(payload, tenantId);

    if (!tenant) {
      errors.push('Tenant not found');
      return { isValid: false, errors, warnings };
    }

    // Check Razorpay configuration
    if (tenant.isActive) {
      if (!tenant.integrations?.razorpayPayment?.keyId) {
        errors.push('Razorpay Key ID is required when tenant is active');
      }
      if (!tenant.integrations?.razorpayPayment?.keySecret) {
        errors.push('Razorpay Key Secret is required when tenant is active');
      }
      if (tenant.integrations?.razorpayPayment?.enabled !== true) {
        warnings.push('Razorpay payment gateway is disabled');
      }
    } else {
      warnings.push('Tenant is not active');
    }

    // Check basic configuration
    if (!tenant.integrations?.paymentSettings?.defaultCurrency) {
      errors.push('Currency is required');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  } catch (error) {
    errors.push(`Validation error: ${error}`);
    return { isValid: false, errors, warnings };
  }
}

/**
 * Log payment activity for debugging and audit trails
 */
export async function logPaymentActivity(payload: Payload, entry: PaymentLogEntry): Promise<void> {
  try {
    await payload.create({
      collection: 'payment-logs',
      data: {
        level: entry.level,
        event: entry.event,
        message: entry.message,
        transactionId: entry.transactionId,
        gateway: entry.gateway,
        metadata: entry.metadata ? JSON.stringify(entry.metadata) : undefined,
      },
    });
  } catch (error) {
    console.error('Failed to log payment activity:', error);
    // Don't throw - logging failures shouldn't break payment processing
  }
}

/**
 * Helper function to determine if a tenant has valid payment configuration
 */
export async function hasTenantPaymentAccess(payload: Payload, tenantId: string): Promise<boolean> {
  const validation = await validateTenantPaymentConfig(payload, tenantId);
  return validation.isValid;
}
