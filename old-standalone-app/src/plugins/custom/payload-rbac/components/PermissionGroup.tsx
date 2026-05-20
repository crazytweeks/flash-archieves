'use client';
import type React from 'react';
import { PermissionRow } from './PermissionRow';

export interface PermissionGroupProps {
  title: string;
  type: 'collection' | 'global';
  items: Array<{ slug: string; label: string }>;
  permissions: Record<string, unknown>[];
  onToggle: (slug: string, action: string, type: 'collection' | 'global') => void;
}

/**
 * Groups permissions by type (Collections or Globals) and renders individual rows.
 */
export const PermissionGroup: React.FC<PermissionGroupProps> = ({
  title,
  type,
  items,
  permissions,
  onToggle,
}) => {
  if (items.length === 0) return null;

  return (
    <div className="permission-group" style={{ marginBottom: '30px' }}>
      <h5
        style={{
          borderBottom: '1px solid var(--theme-elevation-100)',
          paddingBottom: '5px',
          marginBottom: '15px',
        }}
      >
        {title}
      </h5>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {items.map((item) => (
          <PermissionRow
            key={item.slug}
            slug={item.slug}
            label={item.label}
            type={type}
            permissions={
              (permissions.find((p) =>
                (p[type === 'collection' ? 'collections' : 'globals'] as string[])?.includes(
                  item.slug
                )
              )?.permissions as string[]) || []
            }
            onToggle={onToggle}
          />
        ))}
      </div>
    </div>
  );
};
