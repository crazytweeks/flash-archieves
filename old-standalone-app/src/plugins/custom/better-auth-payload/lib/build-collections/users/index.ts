import type { CollectionConfig, Field } from 'payload';
import { baModelKey, defaults } from '../../../constants';
import { getAllRoles } from '../../../helpers/get-all-roles';
import type { BuildCollectionProps, BuiltBetterAuthSchema } from '../../../types';
import { assertAllSchemaFields, getSchemaCollectionSlug } from '../utils/collection-schema';
import { mergeFields } from '../utils/fields';
import { getCollectionFields } from '../utils/transform-schema-fields-to-payload';

export function buildUsersCollection({
  incomingCollections,
  pluginOptions,
  schema: userSchema,
}: Omit<BuildCollectionProps, 'resolvedSchemas'> & {
  schema: BuiltBetterAuthSchema;
}): CollectionConfig {
  const userSlug = getSchemaCollectionSlug({ [baModelKey.user]: userSchema }, baModelKey.user);
  const allRoleOptions = getAllRoles(pluginOptions);

  const existingUserCollection = incomingCollections.find(
    (collection) => collection.slug === userSlug
  );

  // Configure the role field name (standardizing on 'roles' for RBAC compatibility)
  const roleFieldName = pluginOptions.users?.roleFieldName || 'roles';

  // Map the Better-Auth 'role' field to our unified field name
  const fieldOverrides: Record<string, (field: any) => any> = {
    role: (field: any) => ({
      name: roleFieldName, // ALWAYS use configurable role field name to ensure Payload merges the fields
      type: 'select',
      hasMany: true,
      options: allRoleOptions,
      defaultValue: field.defaultValue ?? [defaults.userRole],
      saveToJWT: true,
    }),
    emailVerified: (field: any) => ({
      defaultValue: field.defaultValue ?? false,
      saveToJWT: true,
    }),
  };

  const collectionFields = getCollectionFields({
    schema: userSchema,
    additionalProperties: fieldOverrides,
  });

  let usersCollection: CollectionConfig = {
    ...existingUserCollection,
    slug: userSlug,
    admin: {
      defaultColumns: ['email'],
      useAsTitle: 'email',
      group: pluginOptions?.collectionAdminGroup ?? 'Auth',
      ...existingUserCollection?.admin,
    },
    // Simplified access for now
    access: {
      read: () => true,
      create: () => true,
      update: () => true,
      delete: () => true,
      ...(existingUserCollection?.access ?? {}),
    },
    custom: {
      ...(existingUserCollection?.custom ?? {}),
      betterAuthModelKey: baModelKey.user,
    },
    fields: mergeFields(existingUserCollection?.fields ?? [], collectionFields),
    hooks: {
      ...existingUserCollection?.hooks,
      beforeChange: [
        ...(existingUserCollection?.hooks?.beforeChange || []),
        // Super user email hook - auto-assign super-admin role
        async ({ data, operation }) => {
          if (operation === 'create' && process.env.SUPER_USER_EMAIL) {
            if (data.email === process.env.SUPER_USER_EMAIL) {
              // Use the configured role field name
              data[roleFieldName] = ['super-admin'];
              console.log(
                `[Better-Auth] Super user detected: ${data.email} - assigned super-admin role`
              );
            }
          }
          return data;
        },
      ],
    },
  };

  if (pluginOptions.users?.collectionOverrides) {
    usersCollection = pluginOptions.users.collectionOverrides({
      collection: usersCollection,
    });
  }

  assertAllSchemaFields(usersCollection, userSchema);

  return usersCollection;
}
