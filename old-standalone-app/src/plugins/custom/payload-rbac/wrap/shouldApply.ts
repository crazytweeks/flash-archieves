import type { WrapFilterOptions } from '../types';

/**
 * Determines whether RBAC logic should be applied to a given collection or global slug.
 */
export const shouldApplyRBAC = (
  slug: string,
  filter: WrapFilterOptions<string> | undefined,
  rolesSlug: string,
  additionalAccessSlug: string
): boolean => {
  // Never wrap the RBAC collections themselves
  if (slug === rolesSlug || slug === additionalAccessSlug) return false;

  // Skip internal Payload collections
  if (['payload-preferences', 'payload-migrations'].includes(slug)) return false;

  // Apply filters
  if (!filter) return true;
  if ('include' in filter && filter.include) return filter.include.includes(slug);
  if ('exclude' in filter && filter.exclude) return !filter.exclude.includes(slug);

  return true;
};
