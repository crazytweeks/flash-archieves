import fs from 'node:fs';
import path from 'node:path';
import { mcpPlugin } from '@payloadcms/plugin-mcp';
import z from 'zod/v3';

const _getFileContent = (filePath: string) => {
  try {
    if (fs.existsSync(filePath)) {
      return fs.readFileSync(filePath, 'utf-8');
    }
    return `Error: File not found at ${filePath}`;
  } catch (error: unknown) {
    return `Error reading file at ${filePath}: ${error instanceof Error ? error.message : String(error)}`;
  }
};

const getOfflineAvailability = () => {
  const fileUrl = path.join(__dirname, '../../../../OFFLINE_AVAILABILITY.md');
  // Fallback if the path above doesn't work (depends on how it's bundled/run)
  const fallbackUrl1 = path.join(process.cwd(), 'apps/multi-store/OFFLINE_AVAILABILITY.md');
  const fallbackUrl2 = path.join(process.cwd(), 'OFFLINE_AVAILABILITY.md');

  if (fs.existsSync(fileUrl)) return fs.readFileSync(fileUrl, 'utf-8');
  if (fs.existsSync(fallbackUrl1)) return fs.readFileSync(fallbackUrl1, 'utf-8');
  if (fs.existsSync(fallbackUrl2)) return fs.readFileSync(fallbackUrl2, 'utf-8');

  return `Offline availability data not found. Tried: \n1. ${fileUrl}\n2. ${fallbackUrl1}\n3. ${fallbackUrl2}`;
};

const getReadme = () => {
  const fileUrl = path.join(__dirname, '../../../../README.md');
  const fallbackUrl = path.join(process.cwd(), 'README.md');

  if (fs.existsSync(fileUrl)) return fs.readFileSync(fileUrl, 'utf-8');
  if (fs.existsSync(fallbackUrl)) return fs.readFileSync(fallbackUrl, 'utf-8');

  return `Readme file not found. Tried: \n1. ${fileUrl}\n2. ${fallbackUrl}`;
};

export const mcpCMSPlugin = () =>
  mcpPlugin({
    mcp: {
      tools: [
        {
          name: 'offline-availability',
          parameters: z.object({}).shape,
          description:
            'Offline availability of the products. In website, while giving users recommendations, you can also suggest them to visit the store to get the product.',
          handler: (_args, _req) => {
            const readFile = getOfflineAvailability();

            return {
              content: [
                {
                  text: readFile,
                  type: 'text',
                },
              ],
            };
          },
        },
      ],
      resources: [
        {
          name: 'readme',
          title: 'Readme File',
          description: 'Project readme file',
          uri: 'file:///README.md',
          mimeType: 'text/markdown',
          handler: (uri) => ({
            contents: [
              {
                uri: uri.href,
                text: getReadme(),
              },
            ],
          }),
        },
        {
          name: 'offline-availability',
          title: 'Offline Availability',
          description:
            'Offline availability of the products. In website, while giving users recommendations, you can also suggest them to visit the store to get the product.',
          uri: 'file:///OFFLINE_AVAILABILITY.md',
          mimeType: 'text/markdown',
          handler: (uri) => ({
            contents: [
              {
                uri: uri.href,
                text: getOfflineAvailability(),
              },
            ],
          }),
        },
      ],
    },
    collections: {},
    // collections: {
    //     media: {
    //         enabled: true,
    //         description: `Media are the media files of the site. Media files will be linked to the tenants.`,
    //     },
    //     warehouses: {
    //         enabled: true,
    //         description: `Warehouses are the warehouses of the site. Warehouses will be linked to the tenants.`,
    //     },
    //     "units-of-measure": {
    //         enabled: true,
    //         description: `Units of measure are the units of measure of the items. Units of measure will be linked to the items.`,
    //     },
    //     logo_icons: {
    //         enabled: true,
    //         description: `Logo icons are the logo icons of the site. Logo icons will be linked to the tenants.`,
    //     },
    //     projects: {
    //         enabled: true,
    //         description: `Projects are the projects of the site. Projects will be linked to the tenants.`,
    //     },
    //     posts: {
    //         enabled: true,
    //         description: `Posts are the primary content of your website. Posts will be linked to the tenant. And we shall post details, news, events etc.`,
    //     },
    //     pages: {
    //         enabled: true,
    //         description: `Pages are the static content of your website. Web pages mainly include about us, contact us, privacy policy, terms and conditions etc. As well as predefined shop pages like cart, checkout, order history etc which are not jet manageable in the CMS. Pages will be linked to the tenant.`,
    //     },
    //     products: {
    //         enabled: true,
    //         description: `Products are the items that we sell in the shop. Products includes items and services. Products will be linked to the tenant.`,
    //     },
    //     tenants: {
    //         enabled: {
    //             create: false,
    //             delete: false,
    //             update: false,
    //             find: true
    //         },
    //         description: `Tenants are the stores that we sell in the shop. Each tenant is a separate store. And they will be able to access their own store and the site pages.`,
    //     },
    //     users: {
    //         enabled: {
    //             create: false,
    //             delete: false,
    //             update: false,
    //             find: true
    //         },
    //         description: `Users are the users of the site. Users will have the access to the specific tenants. Only users who have tenant assigned can manage such tenant pages, products, items etc.`,
    //     },
    //     "form-submissions": {
    //         enabled: true,
    //         description: `Form submissions are the submissions of the forms. Form submissions will be linked to the tenant.`,
    //     },
    //     "addresses": {
    //         enabled: true,
    //         description: `Addresses are the addresses of the users. Addresses will be linked to the users. And they will be used to manage the shipping and billing addresses.`,
    //     },
    //     "orders": {
    //         enabled: true,
    //         description: `Orders are the orders of the users. Orders will be linked to the users and the tenants. And they will be used to manage the orders.`,
    //     },

    //     items: {
    //         enabled: true,
    //         description: `Items are the items that we sell in the shop. As well as the ones to maintain stock in the store location. Not all items are available for sale. But it will be used to manage the stock in the store location. The same item will and can be used to manage services as well. Items will be linked to the tenant.`,
    //     },
    //     "item-types": {
    //         enabled: true,
    //         description: `Item types are the types of items that we sell in the shop. Item types will be linked to the items. Example: Physical, Digital, Service etc.`,
    //     },
    //     "item-brands": {
    //         enabled: true,
    //         description: `Item brands are the brands of items that we sell in the shop. Item brands will be linked to the items. Example: Apple, Samsung, Google etc.`,
    //     },
    //     "item-categories": {
    //         enabled: true,
    //         description: `Item categories are the categories of items that we sell in the shop. Item categories will be linked to the items. Example: Phones, Laptops, TVs etc.`,
    //     },
    //     "locations": {
    //         enabled: true,
    //         description: `Locations are the locations of the items. Locations will be linked to the items. Example: Store 1, Store 2 etc.`,
    //     },
    //     "countries": {
    //         enabled: true,
    //         description: `Countries are the countries of the items. Countries will be linked to the addresses. Example: India, USA, UK etc.`,
    //     },
    //     "states": {
    //         enabled: true,
    //         description: `States are the states of the items. States will be linked to the addresses and the countries. Example: Maharashtra, New York, London etc.`,
    //     },
    //     "cities": {
    //         enabled: true,
    //         description: `Cities are the cities of the items. Cities will be linked to the addresses, states and the countries. Example: Mumbai, New York, London etc.`,
    //     },
    //     forms: {
    //         enabled: true,
    //         description: `Forms are the forms of the items. Forms will be linked to the tenants. Example: Contact form, Order form etc. These forms can be used in the pages, posts, products, etc in the rich editor or can be added in the pages, posts, products, etc in the admin panel in the blocks as well.`,
    //     },
    //     "shopping-cart": {
    //         enabled: true,
    //         description: `Shopping cart is the shopping cart of the items, products, etc. Shopping cart will be linked to the users and the tenants. Shopping cart will be used to manage the shopping cart of the users.`,
    //     }
    // },
    userCollection: 'users',
  });
