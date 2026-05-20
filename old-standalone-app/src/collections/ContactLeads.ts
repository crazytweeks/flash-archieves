import type { CollectionConfig } from 'payload';
import { authenticated } from '../access/authenticated';

export const ContactLeads: CollectionConfig = {
  slug: 'contact-leads',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'phone', 'inquiryType', 'status', 'createdAt'],
  },
  access: {
    create: () => true, // Anyone can submit
    read: authenticated, // Admins/Users can read
    update: authenticated,
    delete: authenticated, // Simplest check for now
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'phone',
      type: 'text',
      required: true,
    },
    {
      name: 'email',
      type: 'email',
    },
    {
      name: 'inquiryType',
      type: 'select',
      required: true,
      options: [
        { label: 'Laptop Repair / Service', value: 'repair' },
        { label: 'Pickup & Drop Booking', value: 'pickup' },
        { label: 'Refurbished Laptop Purchase', value: 'purchase' },
        { label: 'Spare Parts / Accessories', value: 'spares' },
        { label: 'Business & Bulk IT Support', value: 'business' },
        { label: 'Data Recovery', value: 'data' },
        { label: 'Component Upgrade', value: 'upgrade' },
        { label: 'General Enquiry', value: 'general' },
      ],
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Contacted', value: 'contacted' },
        { label: 'Closed', value: 'closed' },
      ],
    },
    {
      name: 'message',
      type: 'textarea',
    },
    {
      name: 'details',
      type: 'json',
      admin: {
        description: 'Contains conditional fields based on inquiry type',
      },
    },
    {
      name: 'sourcePage',
      type: 'text',
      admin: {
        position: 'sidebar',
      },
    },
  ],
  timestamps: true,
};
