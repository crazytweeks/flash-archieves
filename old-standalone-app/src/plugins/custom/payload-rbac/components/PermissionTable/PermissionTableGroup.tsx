import { PermissionTableRow } from './PermissionTableRow';
import type { CollectionItem } from './types';
import type { usePermissionActions } from './usePermissionActions';

interface PermissionTableGroupProps {
  groupName: string;
  items: CollectionItem[];
  type: 'collection' | 'global';
  showGroupHeader: boolean;
  permissionActions: ReturnType<typeof usePermissionActions>;
}

export const PermissionTableGroup: React.FC<PermissionTableGroupProps> = ({
  groupName,
  items,
  type,
  showGroupHeader,
  permissionActions,
}) => {
  return (
    <div style={{ marginBottom: '2rem' }}>
      {showGroupHeader && (
        <h3
          style={{
            fontSize: '0.875rem',
            fontWeight: 600,
            color: 'var(--theme-elevation-700)',
            marginBottom: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          {groupName}
        </h3>
      )}

      <table className="rbac-permission-table">
        <thead className="rbac-permission-table__header">
          <tr>
            <th>{type === 'collection' ? 'Collection' : 'Global'}</th>
            <th>Create</th>
            <th>Read</th>
            <th>Update</th>
            <th>Delete</th>
            <th>All</th>
          </tr>
        </thead>
        <tbody className="rbac-permission-table__body">
          {items.length === 0 ? (
            <tr>
              <td colSpan={6} className="rbac-permission-table__empty">
                No {type === 'collection' ? 'collections' : 'globals'} available
              </td>
            </tr>
          ) : (
            items.map((item) => (
              <PermissionTableRow key={item.slug} item={item} {...permissionActions} />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};
