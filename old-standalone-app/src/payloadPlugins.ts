import { payloadCloudPlugin } from '@payloadcms/payload-cloud';
import { formBuilderPlugin } from '@payloadcms/plugin-form-builder';
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs';
import { redirectsPlugin } from '@payloadcms/plugin-redirects';
import { searchPlugin } from '@payloadcms/plugin-search';
import { seoPlugin } from '@payloadcms/plugin-seo';
import type { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types';
import { FixedToolbarFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical';
import { s3Storage } from '@payloadcms/storage-s3';
import type { Plugin } from 'payload';
import { revalidateRedirects } from '@/hooks/revalidateRedirects';
import type { Page, Post } from '@/payload-types';
import { auditorCMSPlugin } from '@/plugins/auditorPlugin';
import { blurDataUrlsCMSPlugin } from '@/plugins/blurDataUrlsPlugin';
import { mcpCMSPlugin } from '@/plugins/mcpPlugin';
import nestedDocsCMSPlugin from '@/plugins/nestedDocsPlugin';
import { rbacCMSPlugin } from '@/plugins/rbacPlugin';
import { themeManagementCMSPlugin } from '@/plugins/themeManagementPlugin';
import { beforeSyncWithSearch } from '@/search/beforeSync';
import { searchFields } from '@/search/fieldOverrides';
import { getServerSideURL } from '@/utilities/getURL';
import { betterAuthCMSPlugin } from './plugins/betterAuthPlugin';

const { S3_FORCE_PATH_STYLE, S3_BUCKET, S3_ACCESS_KEY, S3_SECRET_KEY, S3_REGION, S3_ENDPOINT } =
  process.env;

const generateTitle: GenerateTitle<Post | Page> = ({ doc }) => {
  return doc?.title ? `${doc.title} | Payload Website Template` : 'Payload Website Template';
};

const generateURL: GenerateURL<Post | Page> = ({ doc }) => {
  const url = getServerSideURL();

  return doc?.slug ? `${url}/${doc.slug}` : url;
};

const s3 = s3Storage({
  clientUploads: false,
  acl: 'public-read', // Optional, defaults to private
  collections: {
    media: {
      prefix: 'media',
      disableLocalStorage: true,
    },
  },
  bucket: S3_BUCKET ?? 'mss',
  // signedDownloads: true, // Optional, defaults to false
  enabled: Boolean(S3_ACCESS_KEY && S3_SECRET_KEY && S3_REGION && S3_ENDPOINT),
  disableLocalStorage: true,
  config: {
    forcePathStyle: typeof S3_FORCE_PATH_STYLE === 'boolean' ? S3_FORCE_PATH_STYLE : false,
    endpoint: S3_ENDPOINT,
    // logger: console,
    credentials: {
      accessKeyId: S3_ACCESS_KEY ?? '',
      secretAccessKey: S3_SECRET_KEY ?? '',
    },

    region: S3_REGION,
  },
});

export const payloadPlugins: Plugin[] = [
  s3,
  redirectsPlugin({
    collections: ['pages', 'posts'],
    overrides: {
      // @ts-expect-error - This is a valid override, mapped fields don't resolve to the same type
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'from') {
            return {
              ...field,
              admin: {
                description: 'You will need to rebuild the website when changing this field.',
              },
            };
          }
          return field;
        });
      },
      hooks: {
        afterChange: [revalidateRedirects],
      },
    },
  }),
  nestedDocsPlugin({
    collections: ['categories'],
    generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
  }),
  seoPlugin({
    generateTitle,
    generateURL,
  }),
  formBuilderPlugin({
    fields: {
      payment: false,
    },
    formOverrides: {
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'confirmationMessage') {
            return {
              ...field,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    FixedToolbarFeature(),
                    HeadingFeature({
                      enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'],
                    }),
                  ];
                },
              }),
            };
          }
          return field;
        });
      },
    },
  }),
  searchPlugin({
    collections: ['posts'],
    beforeSync: beforeSyncWithSearch,
    searchOverrides: {
      fields: ({ defaultFields }) => {
        return [...defaultFields, ...searchFields];
      },
    },
  }),

  payloadCloudPlugin(),
  nestedDocsCMSPlugin(),

  blurDataUrlsCMSPlugin(),

  themeManagementCMSPlugin(),

  rbacCMSPlugin(),
  auditorCMSPlugin(),
  mcpCMSPlugin(),

  betterAuthCMSPlugin(),
].filter(Boolean);
