import type { CollectionConfig } from 'payload';
import { baModelKey } from '../../../constants';
import type { BuildCollectionProps, BuiltBetterAuthSchema } from '../../../types';
import { assertAllSchemaFields, getSchemaCollectionSlug } from '../utils/collection-schema';
import { mergeFields } from '../utils/fields';
import { getCollectionFields } from '../utils/transform-schema-fields-to-payload';

export function buildAccountsCollection({
  incomingCollections,
  pluginOptions,
  schema: accountSchema,
}: Omit<BuildCollectionProps, 'resolvedSchemas'> & {
  schema: BuiltBetterAuthSchema;
}): CollectionConfig {
  const accountSlug = getSchemaCollectionSlug(
    { [baModelKey.account]: accountSchema } as any,
    baModelKey.account
  );

  const existingAccountCollection = incomingCollections.find(
    (collection) => collection.slug === accountSlug
  );

  const collectionFields = getCollectionFields({
    schema: accountSchema,
  });

  let accountsCollection: CollectionConfig = {
    ...existingAccountCollection,
    slug: accountSlug,
    admin: {
      useAsTitle: 'providerId',
      group: pluginOptions?.collectionAdminGroup ?? 'Auth',
      ...existingAccountCollection?.admin,
    },
    // Simplified access for now
    access: {
      read: () => true,
      create: () => true,
      update: () => true,
      delete: () => true,
      ...(existingAccountCollection?.access ?? {}),
    },
    custom: {
      ...(existingAccountCollection?.custom ?? {}),
      betterAuthModelKey: baModelKey.account,
    },
    fields: mergeFields(existingAccountCollection?.fields ?? [], collectionFields),
  };

  if (pluginOptions.accounts?.collectionOverrides) {
    accountsCollection = pluginOptions.accounts.collectionOverrides({
      collection: accountsCollection,
    });
  }

  assertAllSchemaFields(accountsCollection, accountSchema);

  return accountsCollection;
}
