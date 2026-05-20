import type { CollectionItem, PermissionType } from './types';

interface PermissionTableRowProps {
  item: CollectionItem;
  hasPermission: (slug: string, permission: PermissionType) => boolean;
  togglePermission: (slug: string, permission: PermissionType) => void;
  toggleAll: (slug: string) => void;
  getPermissions: (slug: string) => PermissionType[];
}

export const PermissionTableRow: React.FC<PermissionTableRowProps> = ({
  item,
  hasPermission,
  togglePermission,
  toggleAll,
  getPermissions,
}) => {
  const permissions = getPermissions(item.slug);
  const hasAny = permissions.length > 0;

  return (
    <tr key={item.slug}>
      <td>{item.label}</td>
      <td className="rbac-permission-table__checkbox">
        <input
          type="checkbox"
          checked={hasPermission(item.slug, 'create')}
          onChange={() => togglePermission(item.slug, 'create')}
        />
      </td>
      <td className="rbac-permission-table__checkbox">
        <input
          type="checkbox"
          checked={hasPermission(item.slug, 'read')}
          onChange={() => togglePermission(item.slug, 'read')}
        />
      </td>
      <td className="rbac-permission-table__checkbox">
        <input
          type="checkbox"
          checked={hasPermission(item.slug, 'update')}
          onChange={() => togglePermission(item.slug, 'update')}
        />
      </td>
      <td className="rbac-permission-table__checkbox">
        <input
          type="checkbox"
          checked={hasPermission(item.slug, 'delete')}
          onChange={() => togglePermission(item.slug, 'delete')}
        />
      </td>
      <td className="rbac-permission-table__checkbox">
        <input type="checkbox" checked={hasAny} onChange={() => toggleAll(item.slug)} />
      </td>
    </tr>
  );
};
