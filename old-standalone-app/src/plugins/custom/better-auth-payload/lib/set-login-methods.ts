import { supportedBAPluginIds } from '../constants';
import { checkPluginExists } from '../helpers/check-plugin-exists';
import type { LoginMethod, PayloadAuthOptions } from '../types';

export function setLoginMethods({ pluginOptions }: { pluginOptions: PayloadAuthOptions }) {
  const betterAuthOptions = pluginOptions.betterAuthOptions ?? {};
  if (pluginOptions?.admin?.loginMethods) return pluginOptions;

  const loginMethods = Object.keys(betterAuthOptions?.socialProviders ?? {});

  if (
    betterAuthOptions?.emailAndPassword?.enabled !== false &&
    (!!betterAuthOptions?.emailAndPassword ||
      pluginOptions.admin?.loginMethods?.includes('emailPassword'))
  ) {
    loginMethods.push('emailPassword');
  }

  if (checkPluginExists(betterAuthOptions as any, supportedBAPluginIds.passkey)) {
    loginMethods.push('passkey');
  }

  pluginOptions.admin = pluginOptions.admin ?? {};
  pluginOptions.admin.loginMethods = loginMethods as LoginMethod[];

  return pluginOptions;
}
