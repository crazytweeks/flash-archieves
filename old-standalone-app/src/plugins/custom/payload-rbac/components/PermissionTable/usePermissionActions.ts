import { useCallback } from 'react';
import type { PermissionArrayItem, PermissionType } from './types';

interface UsePermissionActionsProps {
  value: PermissionArrayItem[] | undefined;
  setValue: (value: PermissionArrayItem[]) => void;
  type: 'collection' | 'global';
}

export const usePermissionActions = ({ value, setValue, type }: UsePermissionActionsProps) => {
  // Use kebab-case field names as defined in constants.ts
  const slugField = type === 'collection' ? 'collection-slug' : 'global-slug';

  const getPermissions = useCallback(
    (slug: string): PermissionType[] => {
      if (!value || !Array.isArray(value)) return [];

      const item = value.find((v) => {
        const slugs = v[slugField];
        return Array.isArray(slugs) && slugs.includes(slug);
      });

      return item?.permissions || [];
    },
    [value, slugField]
  );

  const hasPermission = useCallback(
    (slug: string, permission: PermissionType): boolean => {
      const permissions = getPermissions(slug);
      return permissions.includes(permission);
    },
    [getPermissions]
  );

  const togglePermission = useCallback(
    (slug: string, permission: PermissionType) => {
      const currentValue = Array.isArray(value) ? value : [];
      const existingIndex = currentValue.findIndex((v) => {
        const slugs = v[slugField];
        return Array.isArray(slugs) && slugs.includes(slug);
      });

      if (existingIndex >= 0) {
        const updated = [...currentValue];
        const currentPermissions = updated[existingIndex].permissions || [];

        if (currentPermissions.includes(permission)) {
          updated[existingIndex] = {
            ...updated[existingIndex],
            permissions: currentPermissions.filter((p) => p !== permission),
          };

          if (updated[existingIndex].permissions?.length === 0) {
            updated.splice(existingIndex, 1);
          }
        } else {
          updated[existingIndex] = {
            ...updated[existingIndex],
            permissions: [...currentPermissions, permission],
          };
        }

        setValue(updated);
      } else {
        const newItem: PermissionArrayItem = {
          [slugField]: [slug],
          permissions: [permission],
        };
        setValue([...currentValue, newItem]);
      }
    },
    [value, setValue, slugField]
  );

  const toggleAll = useCallback(
    (slug: string) => {
      const currentPermissions = getPermissions(slug);
      const hasAny = currentPermissions.length > 0;

      const currentValue = Array.isArray(value) ? value : [];

      if (hasAny) {
        const updated = currentValue.filter((v) => {
          const slugs = v[slugField];
          return !Array.isArray(slugs) || !slugs.includes(slug);
        });
        setValue(updated);
      } else {
        const allPermissions: PermissionType[] = ['create', 'read', 'update', 'delete'];
        const existingIndex = currentValue.findIndex((v) => {
          const slugs = v[slugField];
          return Array.isArray(slugs) && slugs.includes(slug);
        });

        if (existingIndex >= 0) {
          const updated = [...currentValue];
          updated[existingIndex] = {
            ...updated[existingIndex],
            permissions: allPermissions,
          };
          setValue(updated);
        } else {
          const newItem: PermissionArrayItem = {
            [slugField]: [slug],
            permissions: allPermissions,
          };
          setValue([...currentValue, newItem]);
        }
      }
    },
    [value, setValue, slugField, getPermissions]
  );

  return {
    getPermissions,
    hasPermission,
    togglePermission,
    toggleAll,
  };
};
