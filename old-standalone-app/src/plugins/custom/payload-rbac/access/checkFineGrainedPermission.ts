import type { Access, AccessArgs, Where } from 'payload';
import type { ActionType } from '../types';
import type { Logger } from '../utils/logger';

export interface PermissionCheckerOptions {
  rolesSlug: string;
  collectionAccessFieldName: string;
  globalAccessFieldName: string;
  additionalAccessFieldName: string;
  collectionAccessSlugFieldName: string;
  globalAccessSlugFieldName: string;
  permissionsFieldName: string;
  roleFieldName: string;
  userRolesFieldName: string;
  superAdminRoles: string[];
  adminRoles: string[];
  logger: Logger;
}

export const checkFineGrainedPermission =
  (slug: string, action: ActionType, options: PermissionCheckerOptions): Access =>
  async (args: AccessArgs): Promise<boolean | Where> => {
    const { req } = args;
    const user = req.user as any;
    if (!user) return false;

    // 1. Resolve user roles
    const userRoles = Array.isArray(user[options.roleFieldName])
      ? (user[options.roleFieldName] as string[])
      : ([user[options.roleFieldName]].filter(Boolean) as string[]);

    // 2. Bypass roles
    if (options.superAdminRoles.some((role) => userRoles.includes(role))) return true;

    // 3. Admin access check
    if (action === 'admin' && options.adminRoles.some((role) => userRoles.includes(role)))
      return true;

    // 4. Fetch Assigned Roles
    const rbacRoles = user[options.userRolesFieldName];
    if (!rbacRoles || !Array.isArray(rbacRoles) || rbacRoles.length === 0) return false;

    // 5. Evaluate Permissions
    const hasPermission = rbacRoles.some((role: Record<string, unknown>) => {
      if (typeof role === 'string') return false; // Unpopulated relation

      // Collection Checks
      const collections = role[options.collectionAccessFieldName] || [];
      const hasCollectionPerm = (collections as Record<string, unknown>[]).some((perm) => {
        const resourceSlug = perm[options.collectionAccessSlugFieldName];
        const slugs = Array.isArray(resourceSlug) ? resourceSlug : [resourceSlug];
        if (!slugs.includes(slug)) return false;

        const allowedActions = (perm[options.permissionsFieldName] || []) as string[];
        return allowedActions.includes(action);
      });

      if (hasCollectionPerm) return true;

      // Global Checks
      const globals = role[options.globalAccessFieldName] || [];
      const hasGlobalPerm = (globals as Record<string, unknown>[]).some((perm) => {
        const resourceSlug = perm[options.globalAccessSlugFieldName];
        const slugs = Array.isArray(resourceSlug) ? resourceSlug : [resourceSlug];
        if (!slugs.includes(slug)) return false;

        const allowedActions = (perm[options.permissionsFieldName] || []) as string[];
        return allowedActions.includes(action);
      });

      return hasGlobalPerm;
    });

    return hasPermission;
  };
