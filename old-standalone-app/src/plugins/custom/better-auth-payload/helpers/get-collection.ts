import { type Collection, type CollectionConfig, flattenAllFields } from 'payload';
import type { BetterAuthFullSchema, ModelKey } from '../generated-types';

export function getCollectionByModelKey(
  collections: Record<string, Collection>,
  modelKey: ModelKey | string
): CollectionConfig {
  const collection = Object.values(collections).find((c) => {
    return c.config?.custom?.betterAuthModelKey === modelKey || c.config?.slug === modelKey;
  });

  if (!collection) {
    throw new Error(`Collection with key ${modelKey} not found`);
  }

  return collection.config;
}

export function getCollectionFieldNameByFieldKeyUntyped(
  collection: CollectionConfig,
  fieldKey: string
): string {
  const fields = flattenAllFields({ fields: collection.fields });
  return (
    fields.find((f) => f.custom?.betterAuthFieldKey === fieldKey || f.name === fieldKey)?.name ??
    fieldKey
  );
}

export function getFieldKeyByCollectionFieldName(
  collection: CollectionConfig,
  fieldName: string
): string {
  const fields = flattenAllFields({ fields: collection.fields });
  return fields.find((f) => f.name === fieldName)?.custom?.betterAuthFieldKey ?? fieldName;
}
