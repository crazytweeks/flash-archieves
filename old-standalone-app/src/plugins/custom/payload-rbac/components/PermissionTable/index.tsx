'use client';
import { useField } from '@payloadcms/ui';
import { useCallback, useState } from 'react';
import { ViewToggle } from '../ViewToggle';
import '../rbac-ui.scss';
import { PermissionTableGroup } from './PermissionTableGroup';
import type { PermissionArrayItem, PermissionTableProps, ViewMode } from './types';
import { useGroupedItems } from './useGroupedItems';
import { usePermissionActions } from './usePermissionActions';

/**
 * Interactive permission table for managing role permissions.
 *
 * Displays collections/globals in a matrix format with permission checkboxes.
 * When enabled via experimentalFlags.tableView, users can switch between
 * the default Payload array fields and this visual table interface.
 *
 * @alpha This component is experimental and the table view may have bugs
 */
export const PermissionTable: React.FC<PermissionTableProps> = ({ path, type, items = [] }) => {
  const { value, setValue } = useField<PermissionArrayItem[]>({ path });

  // Default to 'default' view - users can switch to table if they want
  const [viewMode, setViewMode] = useState<ViewMode>('default');

  const groupedItems = useGroupedItems(items, type);
  const permissionActions = usePermissionActions({ value, setValue, type });

  const handleViewToggle = useCallback((view: ViewMode) => {
    setViewMode(view);
  }, []);

  // Always show the toggle, but hide the table content in default mode
  const groupCount = Object.keys(groupedItems).length;
  const showGroupHeaders = type === 'collection' && groupCount > 1;

  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <ViewToggle currentView={viewMode} onToggle={handleViewToggle} />

      {viewMode === 'table' && (
        <>
          <div className="rbac-alpha-warning">
            <div className="rbac-alpha-warning__icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <title>Alpha Feature</title>
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <p className="rbac-alpha-warning__text">
              <strong>Experimental:</strong> This table view is in alpha. Switch to Default View if
              you encounter issues.
            </p>
          </div>

          {Object.entries(groupedItems).map(([groupName, groupItems]) => (
            <PermissionTableGroup
              key={groupName}
              groupName={groupName}
              items={groupItems}
              type={type}
              showGroupHeader={showGroupHeaders}
              permissionActions={permissionActions}
            />
          ))}
        </>
      )}
    </div>
  );
};
