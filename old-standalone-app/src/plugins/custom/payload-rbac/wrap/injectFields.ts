import type { CollectionConfig, CollectionSlug, Field, SelectField } from 'payload';
import type { RoleOption } from '../types';
import type { Logger } from '../utils/logger';

export interface InjectFieldsOptions {
  collection: CollectionConfig;
  fieldNames: {
    roleFieldName: string;
    userRolesFieldName: string;
  };
  rolesSlug: string;
  roleOptions: RoleOption[];
  defaultRole: string;
  rbacTriggerRoles: string[];
  logger: Logger;
}

/**
 * Injects RBAC management fields into the target user collection.
 */
export const injectRBACFields = (options: InjectFieldsOptions): CollectionConfig => {
  const { collection, fieldNames, rolesSlug, roleOptions, defaultRole, rbacTriggerRoles, logger } =
    options;

  const updatedCollection = { ...collection };
  logger.debug(`Injected RBAC fields into collection: ${collection.slug}`, collection.slug);

  const roleFieldDef: SelectField = {
    name: fieldNames.roleFieldName,
    type: 'select',
    options: roleOptions,
    defaultValue: defaultRole,
    hasMany: true,
    label: 'System Role',
    admin: { position: 'sidebar' },
  };

  const userRolesFieldDef: Field = {
    name: fieldNames.userRolesFieldName,
    type: 'relationship',
    relationTo: rolesSlug as CollectionSlug,
    hasMany: true,
    label: 'Fine-grained RBAC Roles',
    admin: {
      position: 'sidebar',
      condition: (data: Record<string, unknown>) => {
        const val = data[fieldNames.roleFieldName];
        const roles = Array.isArray(val) ? val : [val].filter(Boolean);
        return rbacTriggerRoles.some((r) => roles.includes(r));
      },
    },
  };

  const existingRoleIndex = updatedCollection.fields.findIndex(
    (f) => 'name' in f && f.name === fieldNames.roleFieldName
  );
  if (existingRoleIndex > -1) {
    updatedCollection.fields[existingRoleIndex] = {
      ...roleFieldDef,
      ...(updatedCollection.fields[existingRoleIndex] as SelectField),
      options: roleOptions,
    } as SelectField;
  } else {
    updatedCollection.fields.push(roleFieldDef);
  }

  const existingUserRolesIndex = updatedCollection.fields.findIndex(
    (f) => 'name' in f && f.name === fieldNames.userRolesFieldName
  );
  if (existingUserRolesIndex > -1) {
    updatedCollection.fields[existingUserRolesIndex] = userRolesFieldDef;
  } else {
    updatedCollection.fields.push(userRolesFieldDef);
  }

  return updatedCollection;
};
