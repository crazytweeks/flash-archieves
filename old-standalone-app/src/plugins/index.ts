/**
 * THIS FILE IS NOT BEING USED. CHeck payloadPlugins
 */

// import { emailTemplateCMSPlugin } from "./emailTemplate";

import { payloadCloudPlugin } from '@payloadcms/payload-cloud';
import type { Plugin } from 'payload';
// import { multiTenantCMSPlugin } from "./multiTenantPlugin";
// import { tenantPaymentsPlugin } from "./razorpay";
// import { seoCMSPlugin } from "./seoPlugin";
import { auditorCMSPlugin } from './auditorPlugin';
import { betterAuthCMSPlugin } from './betterAuthPlugin';
import { blurDataUrlsCMSPlugin } from './blurDataUrlsPlugin';
import { mcpCMSPlugin } from './mcpPlugin';
import nestedDocsCMSPlugin from './nestedDocsPlugin';
// import { rbacCMSPlugin } from './rbacPlugin'
import { themeManagementCMSPlugin } from './themeManagementPlugin';

export const plugins: Plugin[] = [
  payloadCloudPlugin(),
  // imageSearchPlugin(),
  nestedDocsCMSPlugin(),
  // seoCMSPlugin(),

  blurDataUrlsCMSPlugin(),

  betterAuthCMSPlugin(),
  // emailTemplateCMSPlugin(),

  // Tenant-aware payment processing
  // tenantPaymentsPlugin(),
  // multiTenantCMSPlugin(),

  themeManagementCMSPlugin(),

  // rbacCMSPlugin(),
  auditorCMSPlugin(),
  mcpCMSPlugin(),
].filter((plugin) => plugin !== undefined); // Filter out any null plugins
