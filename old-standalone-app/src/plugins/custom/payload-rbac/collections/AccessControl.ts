import type { CollectionConfig } from 'payload';
import { _ADDITIONAL_ACCESS_SLUG } from '../constants';

/**
 * Generates the Additional Access collection configuration.
 */
export const getAdditionalAccessCollection = (
  slug: string = _ADDITIONAL_ACCESS_SLUG
): CollectionConfig => ({
  slug,
  admin: {
    useAsTitle: 'key',
    group: 'Auth',
    description: 'Define specific access keys for manual logic checks',
  },
  access: {
    read: () => true,
    create: () => true,
    delete: () => true,
    update: () => true,
  },
  fields: [
    {
      name: 'key',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'Unique identifier for the custom access (e.g., "access-all-regions")',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      admin: {
        description: 'Describe what this access key governs',
      },
    },
  ],
});
