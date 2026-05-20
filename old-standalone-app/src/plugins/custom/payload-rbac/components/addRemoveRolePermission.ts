/**
 * Helper to add or remove a permission from the Role's permission array.
 *
 * @param current - Current permissions array
 * @param slug - Resource slug to toggle
 * @param action - Action to toggle (read, etc)
 * @param type - 'collection' or 'global'
 * @returns Updated array
 */
export const addRemoveRolePermission = (
  current: Record<string, unknown>[] = [],
  slug: string,
  action: string,
  type: 'collection' | 'global'
): Record<string, unknown>[] => {
  const fieldName = type === 'collection' ? 'collections' : 'globals';
  const existingIndex = current.findIndex((p) => (p[fieldName] as string[])?.includes(slug));

  if (existingIndex > -1) {
    const existing = current[existingIndex];
    const currentPerms = (existing.permissions as string[]) || [];

    let newPerms: string[];
    if (currentPerms.includes(action)) {
      newPerms = currentPerms.filter((p: string) => p !== action);
    } else {
      newPerms = [...currentPerms, action];
    }

    if (newPerms.length === 0) {
      return current.filter((_, i) => i !== existingIndex);
    }

    const updated = [...current];
    updated[existingIndex] = { ...existing, permissions: newPerms };
    return updated;
  } else {
    return [...current, { [fieldName]: [slug], permissions: [action] }];
  }
};
