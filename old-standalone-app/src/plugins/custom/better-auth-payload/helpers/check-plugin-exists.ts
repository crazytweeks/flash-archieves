import type { BetterAuthOptions } from 'better-auth';

export function checkPluginExists(options: BetterAuthOptions, pluginId: string): boolean {
  return options.plugins?.some((p: any) => p.id === pluginId) ?? false;
}
