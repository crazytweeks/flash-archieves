import type { CollectionConfig } from 'payload';
import { baModelKey } from '../../constants';
import type { BuildCollectionProps } from '../../types';
import { buildAccountsCollection } from './accounts';
import { buildSessionsCollection } from './sessions';
import { buildUsersCollection } from './users';
import { buildVerificationsCollection } from './verifications';

/**
 * Main builder to orchestrate building all Better Auth related collections
 */
export const buildCollections = (props: BuildCollectionProps): CollectionConfig[] => {
  const { incomingCollections, pluginOptions, resolvedSchemas } = props;

  // Build each collection
  const users = buildUsersCollection({
    incomingCollections,
    pluginOptions,
    schema: resolvedSchemas[baModelKey.user],
  });

  const sessions = buildSessionsCollection({
    incomingCollections,
    pluginOptions,
    schema: resolvedSchemas[baModelKey.session],
  });

  const accounts = buildAccountsCollection({
    incomingCollections,
    pluginOptions,
    schema: resolvedSchemas[baModelKey.account],
  });

  const verifications = buildVerificationsCollection({
    incomingCollections,
    pluginOptions,
    schema: resolvedSchemas[baModelKey.verification],
  });

  // Return generated collections
  return [users, sessions, accounts, verifications];
};
