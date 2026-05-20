import type { AccessArgs } from 'payload';

export interface CustomPermissionOptions {
  roleFieldName: string;
  userRolesFieldName: string;
  customPermissionsFieldName: string;
  superAdminRoles: string[];
}

export const hasCustomPermission =
  (permission: string, options: CustomPermissionOptions) =>
  async (args: AccessArgs): Promise<boolean> => {
    const { req } = args;
    const user = req.user as any;
    if (!user) return false;

    const userRoles = Array.isArray(user[options.roleFieldName])
      ? user[options.roleFieldName]
      : [user[options.roleFieldName]].filter(Boolean);

    if (options.superAdminRoles.some((r) => userRoles.includes(r))) return true;

    const rbacRoles = user[options.userRolesFieldName];
    if (!rbacRoles || !Array.isArray(rbacRoles)) return false;

    return rbacRoles.some((role: Record<string, unknown>) => {
      if (typeof role === 'string') return false;
      const perms = (role[options.customPermissionsFieldName] || []) as string[];
      return perms.includes(permission);
    });
  };

export const hasAnyCustomPermission =
  (permissions: string[], options: CustomPermissionOptions) =>
  async (args: AccessArgs): Promise<boolean> => {
    for (const p of permissions) {
      if (await hasCustomPermission(p, options)(args)) return true;
    }
    return false;
  };

export const hasAllCustomPermissions =
  (permissions: string[], options: CustomPermissionOptions) =>
  async (args: AccessArgs): Promise<boolean> => {
    for (const p of permissions) {
      if (!(await hasCustomPermission(p, options)(args))) return false;
    }
    return true;
  };
