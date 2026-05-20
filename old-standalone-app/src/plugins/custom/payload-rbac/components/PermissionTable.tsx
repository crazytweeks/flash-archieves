'use client';
import { Alert, Card, Checkbox, Separator } from '@heroui/react';
import { useField } from '@payloadcms/ui';
import { useCallback, useMemo, useState } from 'react';
import './rbac-ui.scss';
import { ViewToggle } from './ViewToggle';

export interface PermissionTableProps {
  path: string;
  type: 'collection' | 'global';
  items?: Array<{ slug: string; label: string; group?: string }>;
}

interface ArrayItem {
  collectionAccessSlug?: string[];
  globalAccessSlug?: string[];
  permissions?: string[];
}

/**
 * Interactive permission table for managing role permissions
 */
export const PermissionTable: React.FC<PermissionTableProps> = (props) => {
  const { path, type, items = [] } = props;

  const { value, setValue } = useField<ArrayItem[]>({ path });
  const [viewMode, setViewMode] = useState<'default' | 'table'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('rbac-view-mode') as 'default' | 'table') || 'table';
    }
    return 'table';
  });

  // Group collections by their admin.group
  const groupedItems = useMemo(() => {
    if (type !== 'global') {
      const groups: Record<string, typeof items> = {};
      items.forEach((item) => {
        const group = item.group || 'General';
        if (!groups[group]) {
          groups[group] = [];
        }
        groups[group].push(item);
      });
      return groups;
    }
    return { All: items };
  }, [items, type]);

  // Handle view toggle
  const handleViewToggle = useCallback((view: 'default' | 'table') => {
    setViewMode(view);
    if (typeof window !== 'undefined') {
      localStorage.setItem('rbac-view-mode', view);
    }
  }, []);

  // Get permissions for a specific collection/global
  const getPermissions = useCallback(
    (slug: string): string[] => {
      if (!value || !Array.isArray(value)) return [];
      const slugField = type === 'collection' ? 'collectionAccessSlug' : 'globalAccessSlug';
      const item = value.find((v) => {
        const slugs = (v as any)[slugField];
        return Array.isArray(slugs) && slugs.includes(slug);
      });
      return item?.permissions || [];
    },
    [value, type]
  );

  // Check if a specific permission is granted
  const hasPermission = useCallback(
    (slug: string, permission: string): boolean => {
      const permissions = getPermissions(slug);
      return permissions.includes(permission);
    },
    [getPermissions]
  );

  // Toggle a specific permission
  const togglePermission = useCallback(
    (slug: string, permission: string) => {
      const currentValue = Array.isArray(value) ? value : [];
      const slugField = type === 'collection' ? 'collectionAccessSlug' : 'globalAccessSlug';

      const existingIndex = currentValue.findIndex((v) => {
        const slugs = (v as any)[slugField];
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
        const newItem: ArrayItem = {
          [slugField]: [slug],
          permissions: [permission],
        };
        setValue([...currentValue, newItem]);
      }
    },
    [value, setValue, type]
  );

  // Toggle all permissions
  const toggleAll = useCallback(
    (slug: string) => {
      const currentPermissions = getPermissions(slug);
      const allPossiblePermissions = ['create', 'read', 'update', 'delete'];
      const hasAll = allPossiblePermissions.every((p) => currentPermissions.includes(p));

      const currentValue = Array.isArray(value) ? value : [];
      const slugField = type === 'collection' ? 'collectionAccessSlug' : 'globalAccessSlug';

      if (hasAll) {
        const updated = currentValue.filter((v) => {
          const slugs = (v as any)[slugField];
          return !Array.isArray(slugs) || !slugs.includes(slug);
        });
        setValue(updated);
      } else {
        const existingIndex = currentValue.findIndex((v) => {
          const slugs = (v as any)[slugField];
          return Array.isArray(slugs) && slugs.includes(slug);
        });

        if (existingIndex >= 0) {
          const updated = [...currentValue];
          updated[existingIndex] = {
            ...updated[existingIndex],
            permissions: allPossiblePermissions,
          };
          setValue(updated);
        } else {
          const newItem: ArrayItem = { [slugField]: [slug], permissions: allPossiblePermissions };
          setValue([...currentValue, newItem]);
        }
      }
    },
    [value, setValue, type, getPermissions]
  );

  return (
    <div className="rbac-permission-container mb-6">
      <ViewToggle currentView={viewMode} onToggle={handleViewToggle} />

      {viewMode === 'table' && (
        <div className="flex flex-col gap-6">
          <Alert status="warning">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>Experimental Feature</Alert.Title>
              <Alert.Description>
                This table view is in Alpha. Use List View if you encounter issues.
              </Alert.Description>
            </Alert.Content>
          </Alert>

          {Object.entries(groupedItems).map(([groupName, groupItems]) => (
            <Card
              key={groupName}
              className="border-none bg-background/50 backdrop-blur-md shadow-sm"
            >
              <Card.Header className="flex flex-col items-start px-6 pt-6">
                <Card.Title className="text-lg font-bold text-foreground/80">
                  {groupName}
                </Card.Title>
                <Card.Description className="text-sm text-foreground/50">
                  Manage permissions for {type === 'collection' ? 'collections' : 'globals'} in this
                  group.
                </Card.Description>
              </Card.Header>
              <Separator />
              <Card.Content className="p-0 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-divider bg-foreground/5">
                      <th className="px-6 py-4 font-semibold text-sm">
                        {type === 'collection' ? 'Collection' : 'Global'}
                      </th>
                      <th className="px-4 py-4 font-semibold text-sm text-center">Create</th>
                      <th className="px-4 py-4 font-semibold text-sm text-center">Read</th>
                      <th className="px-4 py-4 font-semibold text-sm text-center">Update</th>
                      <th className="px-4 py-4 font-semibold text-sm text-center">Delete</th>
                      <th className="px-6 py-4 font-semibold text-sm text-center">All</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupItems.map((item) => {
                      const permissions = getPermissions(item.slug);
                      const allPossiblePermissions = ['create', 'read', 'update', 'delete'];
                      const hasAll = allPossiblePermissions.every((p) => permissions.includes(p));

                      return (
                        <tr
                          key={item.slug}
                          className="border-b border-divider hover:bg-foreground/5 transition-colors"
                        >
                          <td className="px-6 py-4 font-medium">{item.label}</td>
                          <td className="px-4 py-4 text-center">
                            <Checkbox
                              isSelected={hasPermission(item.slug, 'create')}
                              onChange={() => togglePermission(item.slug, 'create')}
                              aria-label={`Create permission for ${item.label}`}
                            />
                          </td>
                          <td className="px-4 py-4 text-center">
                            <Checkbox
                              isSelected={hasPermission(item.slug, 'read')}
                              onChange={() => togglePermission(item.slug, 'read')}
                              aria-label={`Read permission for ${item.label}`}
                            />
                          </td>
                          <td className="px-4 py-4 text-center">
                            <Checkbox
                              isSelected={hasPermission(item.slug, 'update')}
                              onChange={() => togglePermission(item.slug, 'update')}
                              aria-label={`Update permission for ${item.label}`}
                            />
                          </td>
                          <td className="px-4 py-4 text-center">
                            <Checkbox
                              isSelected={hasPermission(item.slug, 'delete')}
                              onChange={() => togglePermission(item.slug, 'delete')}
                              aria-label={`Delete permission for ${item.label}`}
                            />
                          </td>
                          <td className="px-6 py-4 text-center">
                            <Checkbox
                              isSelected={hasAll}
                              onChange={() => toggleAll(item.slug)}
                              variant="primary"
                              aria-label={`All permissions for ${item.label}`}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </Card.Content>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
