import { sentryPlugin } from '@payloadcms/plugin-sentry';
import * as Sentry from '@sentry/nextjs';
import type { Config } from 'payload';

export const reactPlugins: Config['plugins'] = [sentryPlugin({ Sentry })];
