import type { CollectionConfig, Config } from 'payload';
import type { BetterAuthSchemas, PayloadAuthOptions } from '../types';

export function applyDisabledDefaultAuthConfig({
  config,
  pluginOptions,
  collectionMap,
  resolvedBetterAuthSchemas,
}: {
  config: Config;
  pluginOptions: PayloadAuthOptions;
  collectionMap: Record<string, CollectionConfig>;
  resolvedBetterAuthSchemas: BetterAuthSchemas;
}) {
  // Logic to disable default auth if needed
  // For now, it's mostly handled by buildCollections setting strategies
}
