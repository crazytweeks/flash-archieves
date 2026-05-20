import type { Access, AccessArgs, CollectionConfig, GlobalConfig, Where } from 'payload';
import { checkFineGrainedPermission } from '../access/checkFineGrainedPermission';
import type { ActionType, DebuggerOptions } from '../types';
import type { Logger } from '../utils/logger';

/**
 * Internal access wrapper that coordinates Super Admin bypass, Admin role checks, and RBAC logic.
 *
 * @param resource - The collection or global being wrapped
 * @param action - The action type (read, create, update, delete, admin)
 * @param options - Resolution options including aliases and bypass roles
 */
export const wrapAccess =
  (
    resource: GlobalConfig | CollectionConfig,
    action: ActionType,
    options: {
      respectConfigAccessFirst: boolean;
      disableDefaultAccess: boolean;
      debug: DebuggerOptions;
      rolesSlug: string;
      fieldNames: Record<string, string>;
      roleFieldName: string;
      rbacTriggerRoles: string[];
      superAdminRoles: string[];
      adminRoles: string[];
      logger: Logger;
      disableRBAC?: boolean;
    }
  ): Access =>
  async (args: AccessArgs): Promise<boolean | Where> => {
    const { logger } = options;
    const { req } = args;
    const user = req.user;

    // 1. skipRBAC bypass
    if (options.debug.skipRBAC) {
      logger.warn(
        `skipRBAC enabled - bypassing RBAC for ${resource.slug}.${action}`,
        resource.slug
      );
      return true;
    }

    // Resolve user roles from the 'role' field
    const userAsRecord = user as any;
    const userRoles = userAsRecord
      ? Array.isArray(userAsRecord[options.roleFieldName])
        ? (userAsRecord[options.roleFieldName] as string[])
        : ([userAsRecord[options.roleFieldName]].filter(Boolean) as string[])
      : [];

    // 2. Super Admin bypass: Persistent protection across all resources
    if (user && options.superAdminRoles.some((r) => userRoles.includes(r))) {
      logger.success(`Super Admin bypass granted for ${resource.slug}.${action}`, resource.slug);
      return true;
    }

    // 3. Admin access check
    if (user && action === 'admin' && options.adminRoles.some((r) => userRoles.includes(r))) {
      logger.success(`Admin access granted for ${resource.slug}.${action}`, resource.slug);
      return true;
    }

    // 4. Check if RBAC logic should be triggered
    const isRBACIncluded = !options.disableRBAC;
    const isTriggerRole =
      options.rbacTriggerRoles.length === 0 ||
      options.rbacTriggerRoles.some((r) => userRoles.includes(r));
    const configAccess = resource.access?.[action as keyof typeof resource.access];

    if (!isRBACIncluded || !isTriggerRole) {
      logger.debug(
        `RBAC skipped (Included: ${isRBACIncluded}, Trigger: ${isTriggerRole}) for ${resource.slug}.${action}`,
        resource.slug
      );
      return typeof configAccess === 'function' ? await (configAccess as Access)(args) : false;
    }

    if (!user) return false;

    // 5. Shared RBAC Runner
    const runRBAC = () =>
      checkFineGrainedPermission(resource.slug, action, {
        rolesSlug: options.rolesSlug,
        logger: logger,
        ...options.fieldNames,
        roleFieldName: options.roleFieldName,
        superAdminRoles: options.superAdminRoles,
        adminRoles: options.adminRoles,
      } as any)(args);

    // 6. Strict Mode: Ignore default access
    if (options.disableDefaultAccess) {
      logger.debug(`Strict Mode enabled for ${resource.slug}.${action}`, resource.slug);
      return await runRBAC();
    }

    // 7. Priority-based wrapping
    if (options.respectConfigAccessFirst) {
      // Config First
      if (typeof configAccess === 'function') {
        const configResult = await (configAccess as Access)(args);
        if (configResult) {
          logger.success(`Config-First granted ${resource.slug}.${action}`, resource.slug);
          return configResult;
        }
      }
      return await runRBAC();
    } else {
      // RBAC First (Default)
      const hasRBACPermission = await runRBAC();
      if (hasRBACPermission) {
        logger.success(`RBAC granted ${resource.slug}.${action}`, resource.slug);
        return true;
      }
      if (typeof configAccess === 'function') {
        const originalAccess = await (configAccess as Access)(args);
        logger.debug(`RBAC fell back to Config for ${resource.slug}.${action}`, resource.slug);
        return originalAccess;
      }
    }

    logger.debug(`Access denied for ${resource.slug}.${action}`, resource.slug);
    return false;
  };
