import { useMemo } from 'react';
import type { CollectionItem, GroupedItems } from './types';

export const useGroupedItems = (
  items: CollectionItem[],
  type: 'collection' | 'global'
): GroupedItems => {
  return useMemo(() => {
    if (type !== 'collection') {
      return { All: items };
    }

    const groups: GroupedItems = {};
    items.forEach((item) => {
      const group = item.group || 'Ungrouped';
      if (!groups[group]) {
        groups[group] = [];
      }
      groups[group].push(item);
    });
    return groups;
  }, [items, type]);
};
