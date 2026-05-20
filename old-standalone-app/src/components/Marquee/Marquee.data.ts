import type { MarqueeProps } from './Marquee';

export const marqueeData = {
  multisoft_clients: {
    title: 'Trusted Service Partner For:',
    speed: 30,
    invertBasedOnTheme: true,
    items: [
      { image: '/assets/multisofts/brands/dell.svg', alt: 'Dell' },
      { image: '/assets/multisofts/brands/hp.svg', alt: 'HP' },
      { image: '/assets/multisofts/brands/lenovo.svg', alt: 'Lenovo' },
      { image: '/assets/multisofts/brands/apple.svg', alt: 'Apple' },
      { image: '/assets/multisofts/brands/toshiba.svg', alt: 'Toshiba' },
      { image: '/assets/multisofts/brands/acer.svg', alt: 'Acer' },
      { image: '/assets/multisofts/brands/asus.svg', alt: 'Asus' },
    ],
  },
  partners: {
    title: 'Our Strategic Partners',
    speed: 50,
    items: [
      { image: 'https://logo.clearbit.com/vercel.com', alt: 'Vercel' },
      {
        image: 'https://logo.clearbit.com/digitalocean.com',
        alt: 'DigitalOcean',
      },
      { image: 'https://logo.clearbit.com/mongodb.com', alt: 'MongoDB' },
    ],
  },
} satisfies Record<string, MarqueeProps>;
