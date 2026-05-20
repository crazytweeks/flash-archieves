import type { CollectionConfig } from 'payload';
import { baModelKey } from '../../../constants';
import type { BuildCollectionProps, BuiltBetterAuthSchema } from '../../../types';
import { assertAllSchemaFields, getSchemaCollectionSlug } from '../utils/collection-schema';
import { mergeFields } from '../utils/fields';
import { getCollectionFields } from '../utils/transform-schema-fields-to-payload';

export function buildSessionsCollection({
  incomingCollections,
  pluginOptions,
  schema: sessionSchema,
}: Omit<BuildCollectionProps, 'resolvedSchemas'> & {
  schema: BuiltBetterAuthSchema;
}): CollectionConfig {
  const sessionSlug = getSchemaCollectionSlug(
    { [baModelKey.session]: sessionSchema } as any,
    baModelKey.session
  );

  const existingSessionCollection = incomingCollections.find(
    (collection) => collection.slug === sessionSlug
  );

  const collectionFields = getCollectionFields({
    schema: sessionSchema,
  });

  let sessionsCollection: CollectionConfig = {
    ...existingSessionCollection,
    slug: sessionSlug,
    admin: {
      useAsTitle: 'token',
      group: pluginOptions?.collectionAdminGroup ?? 'Auth',
      ...existingSessionCollection?.admin,
    },
    // Simplified access for now
    access: {
      read: () => true,
      create: () => true,
      update: () => true,
      delete: () => true,
      ...(existingSessionCollection?.access ?? {}),
    },
    custom: {
      ...(existingSessionCollection?.custom ?? {}),
      betterAuthModelKey: baModelKey.session,
    },
    fields: mergeFields(existingSessionCollection?.fields ?? [], collectionFields),
  };

  if (pluginOptions.sessions?.collectionOverrides) {
    sessionsCollection = pluginOptions.sessions.collectionOverrides({
      collection: sessionsCollection,
    });
  }

  assertAllSchemaFields(sessionsCollection, sessionSchema);

  return sessionsCollection;
}
