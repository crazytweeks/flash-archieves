import { getPayload } from 'payload';
import type { Policy } from '@/payload-types';
import config from '../payload.config';

const policies = [
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    subtitle: 'How we collect, use, and protect your personal data.',
    layout: [
      {
        blockType: 'premiumHero',
        variant: 'minimal',
        title: 'Privacy Policy',
        subtitle: 'How we collect, use, and protect your personal data.',
      },
      {
        blockType: 'contentBlock',
        content: {
          root: {
            type: 'root',
            direction: 'ltr',
            format: '',
            indent: 0,
            version: 1,
            children: [
              {
                type: 'paragraph',
                children: [
                  {
                    type: 'text',
                    text: 'Multisoft Solutions complies with the Digital Personal Data Protection Act, 2023 and the IT Act, 2000.',
                    version: 1,
                  },
                ],
                version: 1,
              },
              {
                type: 'heading',
                tag: 'h3',
                children: [{ type: 'text', text: 'Information We Collect', version: 1 }],
                version: 1,
              },
              {
                type: 'list',
                listType: 'bullet',
                children: [
                  {
                    type: 'listitem',
                    children: [{ type: 'text', text: 'Name, phone, email', version: 1 }],
                    version: 1,
                  },
                  {
                    type: 'listitem',
                    children: [{ type: 'text', text: 'Address for pickup/delivery', version: 1 }],
                    version: 1,
                  },
                  {
                    type: 'listitem',
                    children: [{ type: 'text', text: 'Device details', version: 1 }],
                    version: 1,
                  },
                ],
                version: 1,
              },
            ],
          },
        },
      },
    ],
  },
  {
    slug: 'terms',
    title: 'Terms & Conditions',
    subtitle: 'Rules for using our website and services.',
    layout: [
      {
        blockType: 'premiumHero',
        variant: 'minimal',
        title: 'Terms & Conditions',
        subtitle: 'Rules for using our website and services.',
      },
      {
        blockType: 'contentBlock',
        content: {
          root: {
            type: 'root',
            format: '',
            indent: 0,
            version: 1,
            direction: 'ltr',
            children: [
              {
                type: 'paragraph',
                children: [
                  {
                    type: 'text',
                    text: 'By using our services, you agree to these terms.',
                    version: 1,
                  },
                ],
                version: 1,
              },
            ],
          },
        },
      },
    ],
  },
  {
    slug: 'warranty',
    title: 'Warranty Policy',
    subtitle: 'Limited hardware warranty coverage.',
    layout: [
      {
        blockType: 'premiumHero',
        variant: 'minimal',
        title: 'Warranty Policy',
        subtitle: 'Limited hardware warranty coverage.',
      },
      {
        blockType: 'contentBlock',
        content: {
          root: {
            type: 'root',
            children: [
              {
                type: 'paragraph',
                children: [
                  { type: 'text', text: '30-day testing warranty unless specified.', version: 1 },
                ],
                version: 1,
              },
            ],
            direction: 'ltr',
            format: '',
            indent: 0,
            version: 1,
          },
        },
      },
    ],
  },
  {
    slug: 'returns',
    title: 'Return Policy',
    subtitle: 'Conditions for returning products.',
    layout: [
      {
        blockType: 'premiumHero',
        variant: 'minimal',
        title: 'Return Policy',
        subtitle: 'Conditions for returning products.',
      },
      {
        blockType: 'contentBlock',
        content: {
          root: {
            type: 'root',
            children: [
              {
                type: 'paragraph',
                children: [
                  {
                    type: 'text',
                    text: 'Returns accepted only for defective items within warranty.',
                    version: 1,
                  },
                ],
                version: 1,
              },
            ],
            direction: 'ltr',
            format: '',
            indent: 0,
            version: 1,
          },
        },
      },
    ],
  },
  {
    slug: 'delivery',
    title: 'Delivery Policy',
    subtitle: 'Shipping and order fulfillment terms.',
    layout: [
      {
        blockType: 'premiumHero',
        variant: 'minimal',
        title: 'Delivery Policy',
        subtitle: 'Shipping and order fulfillment terms.',
      },
      {
        blockType: 'contentBlock',
        content: {
          root: {
            type: 'root',
            children: [
              {
                type: 'paragraph',
                children: [
                  {
                    type: 'text',
                    text: 'Subject to availability. Delays may occur. Incorrect addresses may fail.',
                    version: 1,
                  },
                ],
                version: 1,
              },
            ],
            direction: 'ltr',
            format: '',
            indent: 0,
            version: 1,
          },
        },
      },
    ],
  },
  {
    slug: 'payment',
    title: 'Payment Policy',
    subtitle: 'Accepted payment methods.',
    layout: [
      {
        blockType: 'premiumHero',
        variant: 'minimal',
        title: 'Payment Policy',
        subtitle: 'Accepted payment methods.',
      },
      {
        blockType: 'contentBlock',
        content: {
          root: {
            type: 'root',
            children: [
              {
                type: 'paragraph',
                children: [
                  { type: 'text', text: 'UPI, Bank Transfer, Razorpay (future).', version: 1 },
                ],
                version: 1,
              },
            ],
            direction: 'ltr',
            format: '',
            indent: 0,
            version: 1,
          },
        },
      },
    ],
  },
  {
    slug: 'cookies',
    title: 'Cookie Policy',
    subtitle: 'How we use cookies on our website.',
    layout: [
      {
        blockType: 'premiumHero',
        variant: 'minimal',
        title: 'Cookie Policy',
        subtitle: 'How we use cookies on our website.',
      },
      {
        blockType: 'contentBlock',
        content: {
          root: {
            type: 'root',
            children: [
              {
                type: 'paragraph',
                children: [
                  {
                    type: 'text',
                    text: 'We use cookies to enhance user experience, analyze traffic, and improve services.',
                    version: 1,
                  },
                ],
                version: 1,
              },
            ],
            direction: 'ltr',
            format: '',
            indent: 0,
            version: 1,
          },
        },
      },
    ],
  },
  {
    slug: 'grievance',
    title: 'Grievance Redressal',
    subtitle: 'How to raise concerns.',
    layout: [
      {
        blockType: 'premiumHero',
        variant: 'minimal',
        title: 'Grievance Redressal',
        subtitle: 'How to raise concerns.',
      },
      {
        blockType: 'contentBlock',
        content: {
          root: {
            type: 'root',
            children: [
              {
                type: 'paragraph',
                children: [
                  {
                    type: 'text',
                    text: 'Contact: info@multisofts.com | Response within 7 days.',
                    version: 1,
                  },
                ],
                version: 1,
              },
            ],
            direction: 'ltr',
            format: '',
            indent: 0,
            version: 1,
          },
        },
      },
    ],
  },
] satisfies Array<Omit<Policy, 'id' | 'createdAt' | 'updatedAt'>>;

async function seed() {
  const payload = await getPayload({ config });

  console.log('Seeding policies...');

  for (const policy of policies) {
    const existing = await payload.find({
      collection: 'policies',
      where: {
        slug: {
          equals: policy.slug,
        },
      },
    });

    if (existing.docs.length > 0) {
      console.log(`Updating policy: ${policy.slug}`);
      await payload.update({
        collection: 'policies',
        id: existing.docs[0].id,
        data: policy,
      });
    } else {
      console.log(`Creating policy: ${policy.slug}`);
      await payload.create({
        collection: 'policies',
        data: policy,
      });
    }
  }

  console.log('Done!');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
