'use client';
import type React from 'react';

export interface PermissionRowProps {
  slug: string;
  label: string;
  type: 'collection' | 'global';
  permissions: string[];
  onToggle: (slug: string, action: string, type: 'collection' | 'global') => void;
}

/**
 * Renders a single row of checkboxes for a resource (Collection or Global).
 */
export const PermissionRow: React.FC<PermissionRowProps> = ({
  slug,
  label,
  type,
  permissions,
  onToggle,
}) => {
  const actions =
    type === 'collection' ? ['read', 'create', 'update', 'delete', 'admin'] : ['read', 'update'];

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px',
        backgroundColor: 'var(--theme-elevation-50)',
        borderRadius: '4px',
      }}
    >
      <div style={{ fontWeight: 'bold', minWidth: '150px' }}>{label}</div>
      <div style={{ display: 'flex', gap: '15px' }}>
        {actions.map((action) => (
          <label
            key={action}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={permissions.includes(action)}
              onChange={() => onToggle(slug, action, type)}
            />
            {action.charAt(0).toUpperCase() + action.slice(1)}
          </label>
        ))}
      </div>
    </div>
  );
};
