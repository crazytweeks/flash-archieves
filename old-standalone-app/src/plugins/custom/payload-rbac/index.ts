import type {
  AccessArgs,
  CollectionConfig,
  Config,
  GlobalConfig,
  Plugin,
  SelectField,
} from 'payload';
import { getAdditionalAccessCollection } from './collections/AccessControl';
import { getRolesCollection } from './collections/Roles';
import {
  _ADDITIONAL_ACCESS_FIELD_NAME,
  _ADDITIONAL_ACCESS_SLUG,
  _COLLECTION_ACCESS_FIELD_NAME,
  _COLLECTION_ACCESS_SLUG_FIELD_NAME,
  _CUSTOM_PERMISSIONS_FIELD_NAME,
  _GLOBAL_ACCESS_FIELD_NAME,
  _GLOBAL_ACCESS_SLUG_FIELD_NAME,
  _PERMISSIONS_FIELD_NAME,
  _ROLE_FIELD_NAME,
  _ROLES_SLUG,
  _USER_COLLECTION_SLUG,
  _USER_ROLES_FIELD_NAME,
} from './constants';
import type { DebuggerOptions, RBACPluginOptions } from './types';
import { Logger } from './utils/logger';
import { injectRBACFields } from './wrap/injectFields';
import { shouldApplyRBAC } from './wrap/shouldApply';
import { wrapAccess } from './wrap/wrapAccess';

// Re-exports (SERVER ONLY)
/**
 * Check if a user has a specific fine-grained permission for a collection/global.
 * Use this in your own access functions or hooks.
 *
 * @example
 * ```typescript
 * const canEdit = await checkFineGrainedPermission({
 *   user,
 *   slug: 'posts',
 *   action: 'update',
 *   payload,
 * })
 * ```
 */
export { checkFineGrainedPermission } from './access/checkFineGrainedPermission';

/**
 * Utility functions to check custom permissions on a user.
 *
 * @example
 * ```typescript
 * if (hasCustomPermission(user, 'can-publish-posts')) {
 *   // User has the custom permission
 * }
 * ```
 */
export {
  hasAllCustomPermissions,
  hasAnyCustomPermission,
  hasCustomPermission,
} from './access/customPermissions';

/**
 * Payload RBAC Plugin - Role-Based Access Control for Payload CMS.
 *
 * This plugin provides a comprehensive RBAC system that:
 * - Adds role management with fine-grained collection/global permissions
 * - Wraps all collection and global access functions
 * - Supports custom permissions for application-specific needs
 * - Provides admin/super-admin role shortcuts
 *
 * @param options - Plugin configuration options
 * @returns A Payload plugin function
 *
 * @example Basic usage
 * ```typescript
 * import { payloadRBAC } from '@/plugins/custom/payload-rbac'
 *
 * export default buildConfig({
 *   plugins: [
 *     payloadRBAC({
 *       userCollectionSlug: 'users',
 *       collections: { exclude: ['media'] },
 *     }),
 *   ],
 * })
 * ```
 *
 * @example With experimental features
 * ```typescript
 * payloadRBAC({
 *   experimentalFlags: {
 *     tableView: true, // Enable experimental table UI
 *   },
 * })
 * ```
 */
export const payloadRBAC = (options: RBACPluginOptions = {}): Plugin => {
  const {
    disabled = false,
    disableDefaultAccess = false,
    userCollectionSlug = _USER_COLLECTION_SLUG,
    roleField = {},
    customPermissions = [],
    respectConfigAccessFirst = false,
    debugger: debugProp = false,
    experimentalFlags = {},
    overrides = {},
  } = options;

  const debug: DebuggerOptions =
    typeof debugProp === 'boolean'
      ? { logging: debugProp, skipRBAC: debugProp }
      : { logging: false, skipRBAC: false, ...debugProp };

  const logger = new Logger({ logging: debug.logging });

  const rolesSlug = overrides.rolesSlug || _ROLES_SLUG;
  const additionalAccessSlug = overrides.additionalAccessSlug || _ADDITIONAL_ACCESS_SLUG;
  const fieldNames = {
    collectionAccessFieldName: overrides.collectionAccessFieldName || _COLLECTION_ACCESS_FIELD_NAME,
    globalAccessFieldName: overrides.globalAccessFieldName || _GLOBAL_ACCESS_FIELD_NAME,
    customPermissionsFieldName:
      overrides.customPermissionsFieldName || _CUSTOM_PERMISSIONS_FIELD_NAME,
    additionalAccessFieldName: overrides.additionalAccessFieldName || _ADDITIONAL_ACCESS_FIELD_NAME,
    collectionAccessSlugFieldName:
      overrides.collectionAccessSlugFieldName || _COLLECTION_ACCESS_SLUG_FIELD_NAME,
    globalAccessSlugFieldName:
      overrides.globalAccessSlugFieldName || _GLOBAL_ACCESS_SLUG_FIELD_NAME,
    permissionsFieldName: overrides.permissionsFieldName || _PERMISSIONS_FIELD_NAME,
    userRolesFieldName: overrides.userRolesFieldName || _USER_ROLES_FIELD_NAME,
    roleFieldName: overrides.roleFieldName || _ROLE_FIELD_NAME,
  };

  const roleOptions = roleField.options || [
    { label: 'User', value: 'user' },
    { label: 'Admin', value: 'admin' },
    { label: 'Super Admin', value: 'super-admin' },
    { label: 'Custom', value: 'custom' },
  ];
  const defaultRole = roleField.defaultRole || 'user';
  const adminRoles = roleField.adminRoles || ['admin', 'super-admin'];
  const superAdminRoles = roleField.superAdminRoles || ['super-admin'];
  const rbacTriggerRoles = roleField.rbacTriggerRoles || ['custom'];

  return (incomingConfig: Config): Config => {
    if (disabled) return incomingConfig;
    logger.info('Initializing Payload RBAC Plugin...');

    if (experimentalFlags.tableView) {
      logger.warn(
        '⚠️  EXPERIMENTAL: Table view UI enabled for role permissions. This feature is in alpha.'
      );
    }

    const collectionsToMap = (incomingConfig.collections || []).filter((c) =>
      shouldApplyRBAC(c.slug, options.collections, rolesSlug, additionalAccessSlug)
    );
    const globalsToMap = (incomingConfig.globals || []).filter((g) =>
      shouldApplyRBAC(g.slug, options.globals, rolesSlug, additionalAccessSlug)
    );

    const collectionMetadata: SelectField['options'] = collectionsToMap.map((c) => ({
      value: c.slug,
      label:
        typeof c.labels?.singular === 'string'
          ? c.labels.singular
          : c.slug.charAt(0).toUpperCase() + c.slug.slice(1).replace(/-/g, ' '),
    }));

    const globalMetadata: SelectField['options'] = globalsToMap.map((g) => ({
      value: g.slug,
      label:
        typeof g.label === 'string'
          ? g.label
          : g.slug.charAt(0).toUpperCase() + g.slug.slice(1).replace(/-/g, ' '),
    }));

    const customPermissionOptions: SelectField['options'] = customPermissions.map((cp) => ({
      label: cp.label,
      value: cp.key,
    }));

    const wrapOptions = {
      respectConfigAccessFirst,
      disableDefaultAccess,
      debug,
      rolesSlug,
      fieldNames,
      roleFieldName: fieldNames.roleFieldName,
      rbacTriggerRoles,
      superAdminRoles,
      adminRoles,
      logger,
    };

    const collections: CollectionConfig[] = (incomingConfig.collections || []).map((collection) => {
      let updatedCollection = { ...collection };

      if (collection.slug === userCollectionSlug) {
        updatedCollection = injectRBACFields({
          collection: updatedCollection,
          fieldNames,
          rolesSlug,
          roleOptions,
          defaultRole,
          rbacTriggerRoles,
          logger,
        });
      }

      const applyRBAC = shouldApplyRBAC(
        collection.slug,
        options.collections,
        rolesSlug,
        additionalAccessSlug
      );
      const finalWrapOptions = { ...wrapOptions, disableRBAC: !applyRBAC };

      return {
        ...updatedCollection,
        access: {
          ...updatedCollection.access,
          admin: wrapAccess(
            updatedCollection,
            'admin',
            finalWrapOptions as Parameters<typeof wrapAccess>[2]
          ) as unknown as (args: AccessArgs) => Promise<boolean>,
          read: wrapAccess(
            updatedCollection,
            'read',
            finalWrapOptions as Parameters<typeof wrapAccess>[2]
          ),
          create: wrapAccess(
            updatedCollection,
            'create',
            finalWrapOptions as Parameters<typeof wrapAccess>[2]
          ),
          update: wrapAccess(
            updatedCollection,
            'update',
            finalWrapOptions as Parameters<typeof wrapAccess>[2]
          ),
          delete: wrapAccess(
            updatedCollection,
            'delete',
            finalWrapOptions as Parameters<typeof wrapAccess>[2]
          ),
        },
      };
    });

    const globals: GlobalConfig[] = (incomingConfig.globals || []).map((global) => {
      const applyRBAC = shouldApplyRBAC(
        global.slug,
        options.globals,
        rolesSlug,
        additionalAccessSlug
      );
      const finalWrapOptions = { ...wrapOptions, disableRBAC: !applyRBAC };

      return {
        ...global,
        access: {
          ...global.access,
          read: wrapAccess(
            global as GlobalConfig,
            'read',
            finalWrapOptions as Parameters<typeof wrapAccess>[2]
          ),
          update: wrapAccess(
            global as GlobalConfig,
            'update',
            finalWrapOptions as Parameters<typeof wrapAccess>[2]
          ),
        },
      };
    }) as GlobalConfig[];

    const AdditionalAccessCollection = getAdditionalAccessCollection(additionalAccessSlug);
    const baseRolesCollection = getRolesCollection(fieldNames, experimentalFlags, incomingConfig);

    const updatedRolesCollection: CollectionConfig = {
      ...baseRolesCollection,
      slug: rolesSlug,
      fields: baseRolesCollection.fields.map((field) => {
        if (field.type === 'array' && field.name === fieldNames.collectionAccessFieldName) {
          return {
            ...field,
            fields: (field as any).fields.map((subField: Record<string, unknown>) => {
              if (subField.name === fieldNames.collectionAccessSlugFieldName)
                return { ...subField, options: collectionMetadata };
              if (subField.name === fieldNames.permissionsFieldName)
                return {
                  ...subField,
                  options: [
                    { label: 'Read', value: 'read' },
                    { label: 'Create', value: 'create' },
                    { label: 'Update', value: 'update' },
                    { label: 'Delete', value: 'delete' },
                    { label: 'Admin', value: 'admin' },
                  ],
                };
              return subField;
            }),
          };
        }
        if (field.type === 'array' && field.name === fieldNames.globalAccessFieldName) {
          return {
            ...field,
            fields: (field as any).fields.map((subField: Record<string, unknown>) => {
              if (subField.name === fieldNames.globalAccessSlugFieldName)
                return { ...subField, options: globalMetadata };
              if (subField.name === fieldNames.permissionsFieldName)
                return {
                  ...subField,
                  options: [
                    { label: 'Read', value: 'read' },
                    { label: 'Update', value: 'update' },
                  ],
                };
              return subField;
            }),
          };
        }
        if (field.type === 'select' && field.name === fieldNames.customPermissionsFieldName) {
          return {
            ...field,
            options: customPermissionOptions,
          } as SelectField;
        }
        return field;
      }),
    };

    return {
      ...incomingConfig,
      collections: [...collections, AdditionalAccessCollection, updatedRolesCollection],
      globals,
    };
  };
};
