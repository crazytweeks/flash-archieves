/**
 * Type definitions for RBAC Permission Table
 */

export interface PermissionTableProps {
  path: string;
  type: 'collection' | 'global';
  items?: CollectionItem[];
}

export interface CollectionItem {
  slug: string;
  label: string;
  group?: string;
}

export interface PermissionArrayItem {
  'collection-slug'?: string[];
  'global-slug'?: string[];
  permissions?: PermissionType[];
}

export type PermissionType = 'create' | 'read' | 'update' | 'delete';

export type ViewMode = 'default' | 'table';

export interface GroupedItems {
  [groupName: string]: CollectionItem[];
}
