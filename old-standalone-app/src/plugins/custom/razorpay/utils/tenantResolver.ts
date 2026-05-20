/**
 * Tenant Resolution Utility
 * Extracts tenant information from Payload request headers
 */

import type { PayloadRequest } from 'payload';
import type { Product, Tenant } from '@/payload-types';

/**
 * Extract tenant from request host header
 * Uses the same logic as getTenantFromHost in the main app
 */
export async function getTenantFromRequest(req: PayloadRequest): Promise<Tenant | null> {
  try {
    // Get host from headers
    const host =
      req.headers.get('host') ||
      req.headers.get('x-forwarded-host') ||
      req.headers.get('x-original-host');

    if (!host) {
      console.error('No host header found in request');
      return null;
    }

    // Remove port if present
    const cleanHost = host.split(':')[0];

    if (!cleanHost) {
      console.error('Invalid host header');
      return null;
    }

    // Query tenant by domain or slug
    const tenants = await req.payload.find({
      collection: 'tenants',
      where: {
        or: [
          {
            domain: {
              equals: cleanHost,
            },
          },
          {
            domain: {
              equals: cleanHost.replace('www.', ''),
            },
          },
          {
            slug: {
              equals: cleanHost.replace('www.', '').replace('.com', ''),
            },
          },
        ],
      },
      limit: 1,
      depth: 0,
    });

    const tenant = tenants?.docs[0];

    if (!tenant) {
      console.error(`No tenant found for host: ${cleanHost}`);
      return null;
    }

    return tenant;
  } catch (error) {
    console.error('Error extracting tenant from request:', error);
    return null;
  }
}

/**
 * Get tenant slug from tenant object
 */
export function getTenantSlug(tenant: Tenant | null): string | null {
  return tenant?.slug || null;
}

/**
 * Validate that a product belongs to the current tenant
 */
export function validateProductTenant(
  product?: Partial<Product> | null | undefined,
  tenant?: Partial<Tenant> | null | undefined
): boolean {
  if (!product || !tenant) return false;

  if (typeof product.tenant === 'string') {
    return product.tenant === tenant.id;
  }

  if (product.tenant && 'id' in product.tenant) {
    return product.tenant.id === tenant.id;
  }

  return product.tenant === tenant.slug;
}
