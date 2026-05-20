import { auditorPlugin } from 'payload-auditor';

export const auditorCMSPlugin = () =>
  auditorPlugin({
    automation: {
      // logCleanup: {
      // 	cronTime: '0 * * * *', // every hour
      // 	queueName: 'john-doe-queue',
      // },
    },
    collection: {
      trackCollections: [
        {
          slug: 'media',
          hooks: {
            afterChange: {
              update: {
                enabled: true,
              },
            },
          },
        },
        {
          slug: 'users',
          hooks: {
            afterChange: {
              enabled: true,
            },
          },
        },
        {
          slug: 'tenants',
          hooks: {
            afterChange: {
              enabled: true,
              modes: {
                debug: {
                  enabled: true,
                },
              },
            },
          },
        },
      ],
    },
  });
