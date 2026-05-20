import type { DBFieldAttribute } from 'better-auth/db';
import type { BetterAuthOptions as BetterAuthOptionsType } from 'better-auth/types';
import type { CollectionConfig, Config, Field, Payload } from 'payload';
import type { loginMethods, socialProviders } from './constants';
import type { ModelKey } from './generated-types';

export interface BetterAuthOptions
  extends Omit<
    BetterAuthOptionsType,
    'database' | 'user' | 'account' | 'verification' | 'session' | 'advanced'
  > {
  user?: Omit<NonNullable<BetterAuthOptionsType['user']>, 'modelName' | 'fields'>;
  account?: Omit<NonNullable<BetterAuthOptionsType['account']>, 'modelName' | 'fields'>;
  session?: Omit<NonNullable<BetterAuthOptionsType['session']>, 'modelName' | 'fields'>;
  verification?: Omit<NonNullable<BetterAuthOptionsType['verification']>, 'modelName' | 'fields'>;
  advanced?: Omit<NonNullable<BetterAuthOptionsType['advanced']>, 'generateId'>;
}

export type SocialProvider = (typeof socialProviders)[number];
export type LoginMethod = (typeof loginMethods)[number];

export interface PayloadAuthOptions {
  disabled?: boolean;
  disableDefaultPayloadAuth?: boolean;
  admin?: {
    loginMethods?: LoginMethod[];
  };
  debug?: {
    enableDebugLogs?: boolean;
  };
  hidePluginCollections?: boolean;
  collectionAdminGroup?: string;
  betterAuthOptions?: BetterAuthOptions;
  requireAdminInviteForSignUp?: boolean;
  users?: {
    slug?: string;
    defaultRole?: string;
    defaultAdminRole?: string;
    roles?: string[];
    adminRoles?: string[];
    roleFieldName?: string; // Name of the role field (default: 'roles')
    hidden?: boolean;
    allowedFields?: string[];
    collectionOverrides?: (options: { collection: CollectionConfig }) => CollectionConfig;
    blockFirstBetterAuthVerificationEmail?: boolean;
  };
  accounts?: {
    slug?: string;
    hidden?: boolean;
    collectionOverrides?: (options: { collection: CollectionConfig }) => CollectionConfig;
  };
  sessions?: {
    slug?: string;
    hidden?: boolean;
    collectionOverrides?: (options: { collection: CollectionConfig }) => CollectionConfig;
  };
  verifications?: {
    slug?: string;
    hidden?: boolean;
    collectionOverrides?: (options: { collection: CollectionConfig }) => CollectionConfig;
  };
  adminInvitations?: {
    slug?: string;
    sendInviteEmail?: SendAdminInviteEmailFn;
  };
}

export type SendAdminInviteEmailFn = (options: {
  email: string;
  url: string;
  payload: Payload;
}) => Promise<{ success: boolean; message: string }>;

export type SanitizedBetterAuthOptions = BetterAuthOptionsType;

export interface BuiltBetterAuthSchema {
  fields: Record<string, DBFieldAttribute>;
  modelName: string;
  order: number;
}

export type BetterAuthSchemas = Record<ModelKey, BuiltBetterAuthSchema>;

export interface BuildCollectionProps {
  incomingCollections: CollectionConfig[];
  pluginOptions: PayloadAuthOptions;
  resolvedSchemas: BetterAuthSchemas;
}

export type FieldWithIds = Field & { id?: string };

export interface FieldRule {
  condition?: (field: DBFieldAttribute) => boolean;
  transform: (field: DBFieldAttribute) => Partial<Field>;
}

export interface BetterAuthPlugin {
  (config: Config): Config;
  pluginOptions: PayloadAuthOptions;
}

export type BetterAuthReturn<O extends PayloadAuthOptions = PayloadAuthOptions> = {
  handler: (request: Request) => Promise<Response>;
  options: NonNullable<O['betterAuthOptions']>;
  api: any;
  [key: string]: any;
};
