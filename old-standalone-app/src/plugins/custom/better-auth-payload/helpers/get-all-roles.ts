import type { PayloadAuthOptions } from '../types';

/**
 * Get all role options for the custom Better Auth Payload plugin
 */
export const getAllRoles = (options: PayloadAuthOptions) => {
  const roles = options.users?.roles || ['admin', 'user'];
  return roles.map((role) => ({
    label: role.charAt(0).toUpperCase() + role.slice(1),
    value: role,
  }));
};
