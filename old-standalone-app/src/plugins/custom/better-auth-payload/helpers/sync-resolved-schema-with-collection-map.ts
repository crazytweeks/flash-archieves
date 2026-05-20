import type { CollectionConfig } from 'payload';
import type { ModelKey } from '../generated-types';
import type { BetterAuthSchemas, FieldWithIds } from '../types';

export function syncResolvedSchemaWithCollectionMap(
  resolvedSchemas: BetterAuthSchemas,
  collectionMap: Record<string, CollectionConfig>
): BetterAuthSchemas {
  const collections = Object.values(collectionMap);

  const updateReferences = (oldSlug: string, newSlug: string): void => {
    for (const schema of Object.values(resolvedSchemas)) {
      for (const fieldAttr of Object.values(schema.fields)) {
        const ref = (fieldAttr as any).references;
        if (ref?.model === oldSlug) {
          ref.model = newSlug;
        }
      }
    }
  };

  for (const [modelKey, schema] of Object.entries(resolvedSchemas) as [
    ModelKey,
    (typeof resolvedSchemas)[ModelKey],
  ][]) {
    const collection = collections.find((c) => (c.custom as any)?.betterAuthModelKey === modelKey);
    if (!collection) {
      console.error(`Collection not found for model key: ${modelKey}`);
      continue;
    }

    const oldSlug = schema.modelName;
    const newSlug = collection.slug;

    if (oldSlug !== newSlug) {
      updateReferences(oldSlug, newSlug);
      schema.modelName = newSlug;
    }

    const collectionFields: FieldWithIds[] = Array.isArray(collection.fields)
      ? (collection.fields as FieldWithIds[])
      : [];

    for (const [fieldKey, schemaField] of Object.entries(schema.fields)) {
      const matchingField = collectionFields.find((f) => f.custom?.betterAuthFieldKey === fieldKey);

      if (!matchingField) {
        continue;
      }

      const newName = (matchingField as any).name;
      if (newName && schemaField.fieldName !== newName) {
        schemaField.fieldName = newName;
      }
    }
  }

  return resolvedSchemas;
}
