import type { CollectionConfig, CollectionSlug, Config } from 'payload';
import {
  _ADDITIONAL_ACCESS_FIELD_NAME,
  _ADDITIONAL_ACCESS_SLUG,
  _COLLECTION_ACCESS_FIELD_NAME,
  _COLLECTION_ACCESS_SLUG_FIELD_NAME,
  _CUSTOM_PERMISSIONS_FIELD_NAME,
  _GLOBAL_ACCESS_FIELD_NAME,
  _GLOBAL_ACCESS_SLUG_FIELD_NAME,
  _PERMISSIONS_FIELD_NAME,
  _ROLES_SLUG,
} from '../constants';
import type { ExperimentalFlags } from '../types';

/**
 * Interface for overriding field names and slugs in the Roles collection.
 */
export interface RolesCollectionOverrides {
  rolesSlug?: string;
  additionalAccessSlug?: string;
  collectionAccessFieldName?: string;
  globalAccessFieldName?: string;
  customPermissionsFieldName?: string;
  additionalAccessFieldName?: string;
  collectionAccessSlugFieldName?: string;
  globalAccessSlugFieldName?: string;
  permissionsFieldName?: string;
}

/**
 * Generates the Roles collection configuration for RBAC.
 *
 * This collection stores role definitions with their associated permissions
 * for collections and globals.
 *
 * @param overrides - Field name and slug overrides
 * @param experimentalFlags - Experimental feature flags
 * @param config - Payload config to extract collection/global metadata
 * @returns A Payload CollectionConfig for the Roles collection
 */
export const getRolesCollection = (
  overrides: RolesCollectionOverrides = {},
  experimentalFlags: ExperimentalFlags = {},
  config?: Config
): CollectionConfig => {
  const rolesSlug = overrides.rolesSlug || _ROLES_SLUG;
  const additionalAccessSlug = overrides.additionalAccessSlug || _ADDITIONAL_ACCESS_SLUG;

  // Extract collection and global metadata for PermissionTable
  const collectionItems =
    config?.collections?.map((col) => ({
      slug: col.slug,
      label:
        typeof col.labels?.singular === 'string'
          ? col.labels.singular
          : col.slug.charAt(0).toUpperCase() + col.slug.slice(1).replace(/-/g, ' '),
      group: col.admin?.group || 'Ungrouped',
    })) || [];

  const globalItems =
    config?.globals?.map((global) => ({
      slug: global.slug,
      label: global.label || global.slug,
    })) || [];

  const fieldNames = {
    collectionAccess: overrides.collectionAccessFieldName || _COLLECTION_ACCESS_FIELD_NAME,
    globalAccess: overrides.globalAccessFieldName || _GLOBAL_ACCESS_FIELD_NAME,
    customPermissions: overrides.customPermissionsFieldName || _CUSTOM_PERMISSIONS_FIELD_NAME,
    additionalAccess: overrides.additionalAccessFieldName || _ADDITIONAL_ACCESS_FIELD_NAME,
    collectionAccessSlug:
      overrides.collectionAccessSlugFieldName || _COLLECTION_ACCESS_SLUG_FIELD_NAME,
    globalAccessSlug: overrides.globalAccessSlugFieldName || _GLOBAL_ACCESS_SLUG_FIELD_NAME,
    permissions: overrides.permissionsFieldName || _PERMISSIONS_FIELD_NAME,
  };

  return {
    slug: rolesSlug,
    admin: {
      useAsTitle: 'name',
      defaultColumns: ['name', 'slug'],
      pagination: { defaultLimit: 200 },
      group: 'Auth',
      ...(experimentalFlags.tableView && {
        description:
          '⚠️ EXPERIMENTAL: Table view enabled for permissions. Switch to Default View if you encounter issues.',
      }),
    },
    access: {
      read: () => true,
      create: () => true,
      delete: () => true,
      update: () => true,
    },
    fields: [
      {
        type: 'row',
        admin: { position: 'sidebar' },
        fields: [
          {
            name: 'name',
            type: 'text',
            required: true,
            unique: true,
          },
          {
            name: 'slug',
            type: 'text',
            required: true,
            unique: true,
            admin: {
              description: 'Unique identifier for the role',
            },
          },
        ],
      },
      {
        name: fieldNames.collectionAccess,
        type: 'array',
        label: 'Collection Permissions',
        admin: {
          ...(experimentalFlags.tableView && {
            description:
              'Use the table view above for easier permission management, or use the list below for detailed control.',
            components: {
              beforeInput: [
                {
                  path: '@/plugins/custom/payload-rbac/exports/client#PermissionTable',
                  clientProps: {
                    path: fieldNames.collectionAccess,
                    type: 'collection',
                    items: collectionItems,
                  },
                },
              ],
            },
          }),
        },
        fields: [
          {
            name: fieldNames.collectionAccessSlug,
            type: 'select',
            label: 'Collections',
            options: [],
            hasMany: true,
            required: true,
          },
          {
            name: fieldNames.permissions,
            label: 'Permissions',
            type: 'select',
            options: [],
            hasMany: true,
            required: true,
          },
        ],
      },
      {
        name: fieldNames.globalAccess,
        type: 'array',
        label: 'Global Permissions',
        admin: {
          ...(experimentalFlags.tableView && {
            description:
              'Use the table view above for easier permission management, or use the list below for detailed control.',
            components: {
              beforeInput: [
                {
                  path: '@/plugins/custom/payload-rbac/exports/client#PermissionTable',
                  clientProps: {
                    path: fieldNames.globalAccess,
                    type: 'global',
                    items: globalItems,
                  },
                },
              ],
            },
          }),
        },
        fields: [
          {
            name: fieldNames.globalAccessSlug,
            type: 'select',
            label: 'Globals',
            options: [],
            hasMany: true,
            required: true,
          },
          {
            name: fieldNames.permissions,
            label: 'Permissions',
            type: 'select',
            options: [],
            hasMany: true,
            required: true,
          },
        ],
      },
      {
        name: fieldNames.customPermissions,
        type: 'select',
        hasMany: true,
        options: [],
        label: 'Custom Permissions',
      },
      {
        name: fieldNames.additionalAccess,
        type: 'relationship',
        hasMany: true,
        relationTo: additionalAccessSlug as CollectionSlug,
        label: 'Additional Access',
      },
    ],
  };
};
