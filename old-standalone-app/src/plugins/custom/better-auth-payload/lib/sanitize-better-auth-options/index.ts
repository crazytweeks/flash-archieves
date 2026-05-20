import type { CollectionConfig, Config, Payload } from 'payload';
import { baModelKey, baseSlugs } from '../../constants';
import type {
  BetterAuthSchemas,
  PayloadAuthOptions,
  SanitizedBetterAuthOptions,
} from '../../types';
import { set } from '../../utils/set';
import { getSchemaCollectionSlug } from '../build-collections/utils/collection-schema';

export function sanitizeBetterAuthOptions({
  config,
  pluginOptions,
  resolvedSchemas,
  collections,
}: {
  config: Payload['config'] | Config | Promise<Payload['config'] | Config>;
  pluginOptions: PayloadAuthOptions;
  resolvedSchemas: BetterAuthSchemas;
  collections: CollectionConfig[];
}): SanitizedBetterAuthOptions {
  const betterAuthOptions: SanitizedBetterAuthOptions = {
    ...(pluginOptions.betterAuthOptions ?? {}),
  };

  const userCollectionSlug = getSchemaCollectionSlug(resolvedSchemas, baModelKey.user);

  set(betterAuthOptions, `${baModelKey.user}.modelName`, userCollectionSlug);

  const baseModels = [baModelKey.account, baModelKey.session, baModelKey.verification] as const;

  baseModels.forEach((model) =>
    set(betterAuthOptions, `${model}.modelName`, getSchemaCollectionSlug(resolvedSchemas, model))
  );

  set(
    betterAuthOptions,
    `emailAndPassword.enabled`,
    betterAuthOptions.emailAndPassword?.enabled ?? true
  );

  return betterAuthOptions;
}
