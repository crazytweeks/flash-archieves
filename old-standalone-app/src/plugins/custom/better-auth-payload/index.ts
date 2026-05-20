import type { CollectionConfig, Config, SanitizedConfig } from 'payload';
import { getDefaultBetterAuthSchema } from './helpers/get-better-auth-schema';
import { syncResolvedSchemaWithCollectionMap } from './helpers/sync-resolved-schema-with-collection-map';
import { applyDisabledDefaultAuthConfig } from './lib/apply-disabled-default-auth-config';
import { buildCollections } from './lib/build-collections/index';
import { initBetterAuth } from './lib/init-better-auth';
import { sanitizeBetterAuthOptions } from './lib/sanitize-better-auth-options/index';
import { setLoginMethods } from './lib/set-login-methods';
import type { PayloadAuthOptions } from './types';

export * from './helpers/get-collection';
export { getPayloadAuth } from './lib/get-payload-auth';
export { sanitizeBetterAuthOptions } from './lib/sanitize-better-auth-options/index';
export * from './types';

function buildBetterAuthData({
  payloadConfig,
  pluginOptions,
}: {
  payloadConfig: SanitizedConfig;
  pluginOptions: PayloadAuthOptions;
}) {
  pluginOptions = setLoginMethods({ pluginOptions });

  const defaultBetterAuthSchemas = getDefaultBetterAuthSchema(pluginOptions);

  let generatedCollections = buildCollections({
    resolvedSchemas: defaultBetterAuthSchemas,
    incomingCollections: payloadConfig.collections ?? [],
    pluginOptions,
  });

  let collectionMap = (payloadConfig.collections ?? []).reduce(
    (acc, col) => {
      acc[col.slug] = col;
      return acc;
    },
    {} as Record<string, CollectionConfig>
  );

  generatedCollections.forEach((col) => {
    collectionMap[col.slug] = col;
  });

  const resolvedBetterAuthSchemas = syncResolvedSchemaWithCollectionMap(
    defaultBetterAuthSchemas,
    collectionMap
  );

  generatedCollections = buildCollections({
    resolvedSchemas: resolvedBetterAuthSchemas,
    incomingCollections: payloadConfig.collections ?? [],
    pluginOptions,
  });

  collectionMap = (payloadConfig.collections ?? []).reduce(
    (acc, col) => {
      acc[col.slug] = col;
      return acc;
    },
    {} as Record<string, CollectionConfig>
  );

  generatedCollections.forEach((col) => {
    collectionMap[col.slug] = col;
  });

  const sanitizedBetterAuthOptions = sanitizeBetterAuthOptions({
    config: payloadConfig,
    pluginOptions,
    resolvedSchemas: resolvedBetterAuthSchemas,
    collections: Object.values(collectionMap),
  });

  pluginOptions.betterAuthOptions = sanitizedBetterAuthOptions;

  return {
    pluginOptions,
    collectionMap,
    resolvedBetterAuthSchemas,
    sanitizedBetterAuthOptions,
  };
}

export function betterAuthPlugin(pluginOptions: PayloadAuthOptions) {
  return (config: Config): Config => {
    if (pluginOptions.disabled) {
      return config;
    }

    config.custom = {
      ...config.custom,
      hasBetterAuthPlugin: true,
    };

    const { collectionMap, resolvedBetterAuthSchemas, sanitizedBetterAuthOptions } =
      buildBetterAuthData({
        payloadConfig: config as SanitizedConfig,
        pluginOptions,
      });

    if (pluginOptions.disableDefaultPayloadAuth) {
      applyDisabledDefaultAuthConfig({
        config,
        pluginOptions,
        collectionMap,
        resolvedBetterAuthSchemas,
      });
    }

    config.collections = Object.values(collectionMap);

    const incomingOnInit = config.onInit;

    config.onInit = async (payload) => {
      try {
        if (incomingOnInit) {
          await incomingOnInit(payload);
        }

        const auth = initBetterAuth<typeof pluginOptions>({
          payload,
          idType: payload.db.defaultIDType,
          options: {
            ...sanitizedBetterAuthOptions,
            enableDebugLogs: pluginOptions.debug?.enableDebugLogs ?? false,
          },
        });

        Object.defineProperty(payload, 'betterAuth', {
          value: auth,
          writable: false,
          configurable: false,
        });
      } catch (error) {
        console.error('Failed to initialize BetterAuth:', error);
        throw error;
      }
    };

    return config;
  };
}
