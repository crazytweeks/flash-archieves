import type { CollectionConfig } from 'payload';
import { baModelKey } from '../../../constants';
import type { BuildCollectionProps, BuiltBetterAuthSchema } from '../../../types';
import { assertAllSchemaFields, getSchemaCollectionSlug } from '../utils/collection-schema';
import { mergeFields } from '../utils/fields';
import { getCollectionFields } from '../utils/transform-schema-fields-to-payload';

export function buildVerificationsCollection({
  incomingCollections,
  pluginOptions,
  schema: verificationSchema,
}: Omit<BuildCollectionProps, 'resolvedSchemas'> & {
  schema: BuiltBetterAuthSchema;
}): CollectionConfig {
  const verificationSlug = getSchemaCollectionSlug(
    { [baModelKey.verification]: verificationSchema } as any,
    baModelKey.verification
  );

  const existingVerificationCollection = incomingCollections.find(
    (collection) => collection.slug === verificationSlug
  );

  const collectionFields = getCollectionFields({
    schema: verificationSchema,
  });

  let verificationsCollection: CollectionConfig = {
    ...existingVerificationCollection,
    slug: verificationSlug,
    admin: {
      useAsTitle: 'identifier',
      group: pluginOptions?.collectionAdminGroup ?? 'Auth',
      ...existingVerificationCollection?.admin,
    },
    // Simplified access for now
    access: {
      read: () => true,
      create: () => true,
      update: () => true,
      delete: () => true,
      ...(existingVerificationCollection?.access ?? {}),
    },
    custom: {
      ...(existingVerificationCollection?.custom ?? {}),
      betterAuthModelKey: baModelKey.verification,
    },
    fields: mergeFields(existingVerificationCollection?.fields ?? [], collectionFields),
  };

  if (pluginOptions.verifications?.collectionOverrides) {
    verificationsCollection = pluginOptions.verifications.collectionOverrides({
      collection: verificationsCollection,
    });
  }

  assertAllSchemaFields(verificationsCollection, verificationSchema);

  return verificationsCollection;
}
