export const socialProviders = [
  'apple',
  'discord',
  'facebook',
  'github',
  'google',
  'linkedin',
  'microsoft',
  'spotify',
  'tiktok',
  'twitter',
  'twitch',
  'zoom',
  'gitlab',
  'roblox',
  'vk',
  'kick',
  'reddit',
] as const;

export const loginMethods = [
  'emailPassword',
  'magicLink',
  'emailOTP',
  'phonePassword',
  'phoneOTP',
  'phoneMagicLink',
  'passkey',
  ...socialProviders,
] as const;

export const baseSlugs = {
  users: 'users',
  sessions: 'sessions',
  accounts: 'accounts',
  verifications: 'verifications',
  adminInvitations: 'admin-invitations',
} as const;

export const baModelKey = {
  user: 'user',
  session: 'session',
  account: 'account',
  verification: 'verification',
} as const;

export const baModelKeyToSlug = {
  user: baseSlugs.users,
  session: baseSlugs.sessions,
  account: baseSlugs.accounts,
  verification: baseSlugs.verifications,
} as const;

export const baModelFieldKeysToFieldNames = {
  user: {
    role: 'role',
  },
  account: {
    userId: 'user',
  },
  session: {
    userId: 'user',
  },
} as const;

export const supportedBAPluginIds = {
  passkey: 'passkey',
  scim: 'scim',
  sso: 'sso',
  stripe: 'stripe',
  harmony: 'harmony',
  username: 'username',
  admin: 'admin',
  apiKey: 'api-key',
  bearer: 'bearer',
  customSession: 'custom-session',
  deviceAuthorization: 'device-authorization',
  emailOTP: 'email-otp',
  genericOAuth: 'generic-oauth',
  jwt: 'jwt',
  lastLoginMethod: 'last-login-method',
  magicLink: 'magic-link',
  multiSession: 'multi-session',
  oidcProvider: 'oidc-provider',
  oneTap: 'one-tap',
  oneTimeToken: 'one-time-token',
  openAPI: 'open-api',
  organization: 'organization',
  phoneNumber: 'phone-number',
  twoFactor: 'two-factor',
  anonymous: 'anonymous',
} as const;

export const adminRoutes = {
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  adminSignup: '/signup',
  adminLogin: '/login',
  loginRedirect: '/login-redirect',
  twoFactorVerify: '/two-factor-verify',
} as const;

export const defaults = {
  adminRole: 'admin',
  userRole: 'user',
} as const;
