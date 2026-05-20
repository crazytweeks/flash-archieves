import type { FeatureSectionProps } from './FeatureSection';

export const featureSectionData = {
  multisoft_main: {
    title: 'Why Choose Multisoft Solutions?',
    description:
      'With decades of experience in the IT hardware industry, Multisoft Solutions has built a reputation for supplying dependable laptop spare parts backed by transparent warranty and consistent service.',
    variant: 'grid' as const,
    features: [
      {
        title: 'Quality Inspected',
        text: 'Carefully inspected and tested products before dispatch.',
      },
      {
        title: 'Clear Warranty',
        text: 'Clear warranty and replacement policies for peace of mind.',
      },
      {
        title: 'Bulk Support',
        text: 'Bulk and enterprise order support for large-scale requirements.',
      },
      {
        title: 'Long-term Partnerships',
        text: 'Building long-term relationships with service partners across India.',
      },
    ],
  },
  product_focus: {
    title: 'Experience Unmatched Performance',
    description: 'Our core engine is optimized for high-throughput and low-latency workloads.',
    variant: 'image-right' as const,
    image:
      'https://images.unsplash.com/photo-1551288049-bbdac8626ad1?q=80&w=2070&auto=format&fit=crop',
    features: [
      {
        title: 'Optimized Queries',
        text: 'Proprietary indexing for ultra-fast data retrieval.',
      },
      {
        title: 'Auto-Scaling',
        text: 'Dynamically adjusts resources based on real-time demand.',
      },
    ],
  },
  stacked_benefits: {
    title: 'Integrated Workflow Solutions',
    variant: 'stacked' as const,
    features: [
      {
        title: 'Centralized Control',
        text: 'Manage all your assets and users from a single unified dashboard.',
      },
      {
        title: 'Bespoke Integration',
        text: 'Custom connectors for all your existing enterprise tools.',
      },
    ],
  },
  multisoft_data_recovery_features: {
    title: 'Expert Data Recovery Solutions',
    description:
      'We employ industry-standard techniques to retrieve data from virtually any storage medium.',
    variant: 'grid' as const,
    features: [
      {
        title: 'HDD/SSD Recovery',
        text: 'Logical and physical recovery from crashed or formatted drives.',
      },
      {
        title: 'RAID Array Repair',
        text: 'Complex reconstruction for server-level storage systems.',
      },
      {
        title: 'No Data, No Fee',
        text: 'Peace of mind with our outcome-based service guarantee.',
      },
    ],
  },
  multisoft_laptop_service_features: {
    title: 'Comprehensive Hardware Support',
    description:
      'Precise diagnostics and fast turn-around times for all enterprise and consumer laptops.',
    variant: 'grid' as const,
    features: [
      {
        title: 'Screen & Keyboard',
        text: 'Express replacement for broken displays and faulty inputs.',
      },
      {
        title: 'BGA Reballing',
        text: 'Expert chip-level soldering for GPU and CPU issues.',
      },
      {
        title: 'Liquid Damage',
        text: 'Ionic cleaning and circuit repair for accidental spills.',
      },
    ],
  },
} satisfies Record<string, FeatureSectionProps>;
