import type { PremiumHeroProps } from './PremiumHero';

export const premiumHeroData = {
  multisoft_main: {
    title: 'Complete Laptop Spare Parts Solutions',
    subtitle:
      'Trusted supplier of laptop spare parts, refurbished components, and accessories since 1996.',
    description:
      'Serving service centers, IT vendors, and enterprises across India with quality-tested laptop components.',
    media: {
      url: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?q=80&w=1974&auto=format&fit=crop',
    },
    align: 'center' as const,
    ctas: [
      { label: 'Shop Laptop Spare Parts', href: '/static/multisofts/shop' },
      { label: 'Contact Sales', href: '/static/multisofts/contact' },
    ],
  },
  minimal_office: {
    title: 'Clean Code. Clear Results.',
    subtitle:
      'We build digital backbones that let your business breathe and scale without friction.',
    align: 'left' as const,
  },
  cyber_gradient: {
    title: 'Unbreakable Security by Design',
    subtitle:
      'Zero-trust architecture implemented from the first line of code to the final deployment.',
    media: {
      url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop',
    },
    align: 'center' as const,
  },
  multisoft_data_recovery: {
    title: 'Professional Data Recovery',
    subtitle: 'When Data Loss is Not an Option',
    description:
      'We specialize in recovering critical data from HDD, SSD, USB, and RAID systems using advanced clean-room protocols.',
    media: {
      url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc48?q=80&w=2000&auto=format&fit=crop',
    },
    align: 'left' as const,
    ctas: [
      { label: 'Book a Scan', href: '/static/multisofts/contact' },
      { label: 'View Success Stories', href: '/static/multisofts/about' },
    ],
  },
  multisoft_laptop_service: {
    title: 'Advanced Laptop Service',
    subtitle: 'Chip-Level Expertise You Can Trust',
    description:
      'From basic screen replacements to complex motherboard reballing, we handle it all with OEM-grade diagnostic tools.',
    media: {
      url: 'https://images.unsplash.com/photo-1597733336794-12d05021d510?q=80&w=1974&auto=format&fit=crop',
    },
    align: 'center' as const,
    ctas: [
      { label: 'Request Quote', href: '/static/multisofts/contact' },
      { label: 'Visit Nearest Center', href: '/static/multisofts/contact' },
    ],
  },
} satisfies Record<string, PremiumHeroProps>;
