import type { Access } from 'payload';

export const isSuperAdmin: Access = ({ req: { user } }) => {
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-expect-error
  return Boolean(user?.roles?.includes('super-admin'));
};
