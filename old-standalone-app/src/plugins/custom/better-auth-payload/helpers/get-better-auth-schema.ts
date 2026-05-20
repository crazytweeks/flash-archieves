import type { DBFieldAttribute } from 'better-auth/db';
import { getAuthTables } from 'better-auth/db';
import { baModelFieldKeysToFieldNames, baModelKey, defaults } from '../constants';
import type { ModelKey } from '../generated-types';
import type { BetterAuthSchemas, PayloadAuthOptions } from '../types';
import { set } from '../utils/set';
import { getDefaultCollectionSlug } from './get-collection-slug';

export function getDefaultBetterAuthSchema(pluginOptions: PayloadAuthOptions): BetterAuthSchemas {
  const betterAuthOptions = pluginOptions.betterAuthOptions ?? {};

  // Add role field for RBAC
  set(betterAuthOptions as any, `${baModelKey.user}.additionalFields.role`, {
    type: 'string',
    defaultValue: pluginOptions.users?.defaultRole || defaults.userRole,
    input: false,
  });

  const tables = getAuthTables(betterAuthOptions as any);
  const schema: Partial<BetterAuthSchemas> = {};

  for (const modelKey of Object.keys(tables) as ModelKey[]) {
    const table = tables[modelKey];
    const resolvedModelName = getDefaultCollectionSlug({
      modelKey,
      pluginOptions,
    });

    const defaultFieldMap =
      (baModelFieldKeysToFieldNames as Record<string, Record<string, string>>)[modelKey] ?? {};

    const actualFields: Record<string, DBFieldAttribute> = {};

    Object.entries(table.fields).forEach(([fieldKey, fieldValue]) => {
      const newField: DBFieldAttribute = {
        ...fieldValue,
        fieldName: defaultFieldMap[fieldKey] ?? fieldKey,
      };

      if (fieldValue.references) {
        const refModelKey = fieldValue.references.model as string;
        const resolvedRefModelName = getDefaultCollectionSlug({
          modelKey: refModelKey,
          pluginOptions,
        });
        newField.references = {
          model: resolvedRefModelName,
          field: fieldValue.references.field,
        };
      }

      actualFields[fieldKey] = newField;
    });

    schema[modelKey] = {
      modelName: resolvedModelName,
      fields: actualFields,
      order: table.order || Infinity,
    };
  }

  return schema as BetterAuthSchemas;
}
