import { type CollectionConfig, flattenAllFields } from 'payload';
import type { BetterAuthFullSchema, ModelKey } from '../../../generated-types';
import type { BetterAuthSchemas, BuiltBetterAuthSchema } from '../../../types';

export function getSchemaCollectionSlug(
  resolvedSchemas: Partial<BetterAuthSchemas>,
  model: ModelKey
): string {
  return resolvedSchemas?.[model]?.modelName ?? model;
}

export function getSchemaFieldName<M extends ModelKey>(
  resolvedSchemas: Partial<BetterAuthSchemas>,
  model: M,
  fieldKey: Extract<keyof BetterAuthFullSchema[M], string>
): string {
  return resolvedSchemas?.[model]?.fields?.[fieldKey]?.fieldName ?? fieldKey;
}

export function assertAllSchemaFields(
  collection: CollectionConfig,
  schema: BuiltBetterAuthSchema
): void {
  const schemaFieldKeys = Object.keys(schema.fields);
  const collectionFields = flattenAllFields({ fields: collection.fields });
  const collectionBetterAuthKeys = new Set(
    collectionFields
      .map((field) => field.custom?.betterAuthFieldKey)
      .filter((key): key is string => typeof key === 'string')
  );

  const missingFields = schemaFieldKeys.filter((key) => !collectionBetterAuthKeys.has(key));
  if (missingFields.length === 0) return;

  // We won't throw for now to avoid blocking development, but we'll log it
  console.warn(
    `Missing required custom.betterAuthFieldKeys in collection "${collection.slug}": ${missingFields.join(', ')}`
  );
}
