import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs';

const nestedDocsCMSPlugin = () =>
  nestedDocsPlugin({
    collections: ['categories'],
    generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
  });

export default nestedDocsCMSPlugin;
