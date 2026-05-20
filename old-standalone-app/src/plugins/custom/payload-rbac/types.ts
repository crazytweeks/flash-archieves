import type { CollectionSlug, GlobalSlug } from 'payload';

export type ActionType = 'create' | 'read' | 'update' | 'delete' | 'admin';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'success';

/**
 * Debugger configuration options for the RBAC plugin.
 */
export interface DebuggerOptions {
  /** Enable verbose logging */
  logging?: boolean;
  /** Skip RBAC evaluation entirely (for debugging) */
  skipRBAC?: boolean;
}

export type WrapFilterOptions<T extends string | CollectionSlug | GlobalSlug | unknown> =
  | { include: T[]; exclude?: never }
  | { exclude: T[]; include?: never }
  | { include?: never; exclude?: never };

/**
 * Configuration for a role option in the role select field.
 */
export interface RoleOption {
  /** Display label for the role */
  label: string;
  /** Value stored in the database */
  value: string;
}

/**
 * Configuration options for the role field on the user collection.
 */
export interface RoleFieldOptions {
  /** Options for the role field @default Standard roles */
  options?: RoleOption[];
  /** Default role for new users @default 'user' */
  defaultRole?: string;
  /** Roles that gain full admin access @default ['admin', 'super-admin'] */
  adminRoles?: string[];
  /** Roles that bypass all RBAC checks @default ['super-admin'] */
  superAdminRoles?: string[];
  /** Roles that trigger fine-grained RBAC evaluation @default ['custom'] */
  rbacTriggerRoles?: string[];
}

/**
 * Custom permission definition for fine-grained access control.
 */
export interface CustomPermission {
  /** Unique key identifier for the permission */
  key: string;
  /** Display label for the permission */
  label: string;
}

/**
 * Experimental features configuration.
 * These features are in development and may change or be removed.
 *
 * @alpha All features in this interface are considered experimental
 */
export interface ExperimentalFlags {
  /**
   * Enable an interactive table view for managing role permissions.
   * When enabled, users can toggle between the default array fields
   * and a checkbox table matrix.
   *
   * @default false
   * @alpha This feature is experimental and may have bugs
   */
  tableView?: boolean;
}

/**
 * Configuration options for the Payload RBAC Plugin.
 *
 * @example
 * ```typescript
 * payloadRBAC({
 *   userCollectionSlug: 'users',
 *   roleField: {
 *     defaultRole: 'user',
 *     adminRoles: ['admin', 'super-admin'],
 *   },
 *   collections: {
 *     exclude: ['media'], // Don't apply RBAC to media collection
 *   },
 * })
 * ```
 */
export interface RBACPluginOptions {
  /** Whether the plugin is disabled @default false */
  disabled?: boolean;
  /** Bypasses default Payload access entirely if RBAC exists @default false */
  disableDefaultAccess?: boolean;
  /** Target user collection slug @default 'users' */
  userCollectionSlug?: CollectionSlug;
  /** Role field configuration */
  roleField?: RoleFieldOptions;
  /** Custom type-safe permissions defined by developers */
  customPermissions?: CustomPermission[];
  /** Collections to apply RBAC to (include/exclude filter) */
  collections?: WrapFilterOptions<CollectionSlug>;
  /** Globals to apply RBAC to (include/exclude filter) */
  globals?: WrapFilterOptions<GlobalSlug>;
  /** Whether to check original config access before RBAC @default false */
  respectConfigAccessFirst?: boolean;
  /** Advanced debugger and logging configuration @default false */
  debugger?: boolean | DebuggerOptions;
  /**
   * Experimental features configuration.
   * Enable experimental features with caution - they may have bugs.
   */
  experimentalFlags?: ExperimentalFlags;
  /** Override default slugs and field names */
  overrides?: {
    rolesSlug?: string;
    additionalAccessSlug?: string;
    collectionAccessFieldName?: CollectionSlug;
    globalAccessFieldName?: GlobalSlug;
    customPermissionsFieldName?: string;
    additionalAccessFieldName?: string;
    collectionAccessSlugFieldName?: string;
    globalAccessSlugFieldName?: string;
    permissionsFieldName?: string;
    userRolesFieldName?: CollectionSlug;
    roleFieldName?: CollectionSlug;
  };
}
