import type { AuthStrategy } from 'payload';
import { baseSlugs } from '../../../constants';
import { getPayloadAuth } from '../../get-payload-auth';

export function betterAuthStrategy(userSlug?: string): AuthStrategy {
  return {
    name: 'better-auth',
    authenticate: async ({ payload, headers }) => {
      try {
        const payloadAuth = await getPayloadAuth(payload.config);

        const res = await (payloadAuth.betterAuth.api as any).getSession({
          headers,
        });

        if (!res) {
          return { user: null };
        }
        const userId = res.session.userId ?? res.user.id;
        if (!userId) {
          return { user: null };
        }
        const user = await payloadAuth.findByID({
          collection: (userSlug ?? baseSlugs.users) as any,
          id: userId,
        });
        if (!user) {
          return { user: null };
        }
        return {
          user: {
            ...user,
            collection: (userSlug ?? baseSlugs.users) as any,
            _strategy: 'better-auth',
          },
        };
      } catch (error) {
        console.error('Better Auth Strategy Error:', error);
        return { user: null };
      }
    },
  };
}
