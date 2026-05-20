import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mongooseAdapter } from '@payloadcms/db-mongodb';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { buildConfig } from 'payload';
import sharp from 'sharp';

import { Categories } from './collections/Categories';
import { ContactLeads } from './collections/ContactLeads';
import { Media } from './collections/Media';
import { Pages } from './collections/Pages';
import { Policies } from './collections/Policies';
import { Posts } from './collections/Posts';
import { Users } from './collections/Users';
import { emailPayloadAdaptor } from './lib/email';
import { payloadPlugins } from './payloadPlugins';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const { DATABASE_URL } = process.env;

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  email: emailPayloadAdaptor,
  collections: [Users, Media, Pages, Policies, Posts, Categories, ContactLeads],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: DATABASE_URL ?? '',
  }),
  sharp,
  plugins: payloadPlugins,
});
