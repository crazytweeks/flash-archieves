import type { CardGridProps } from './CardGrid';

export const cardGridData = {
  multisoft_main: {
    columns: 3,
    cards: [
      {
        title: 'Laptop Keyboards',
        description: 'Replacement keyboards for all leading laptop brands.',
        tag: 'Product',
        link: '/static/multisofts/shop/keyboards',
      },
      {
        title: 'Laptop Motherboards',
        description: 'Refurbished and tested motherboards for peak performance.',
        tag: 'Product',
        link: '/static/multisofts/shop/motherboards',
      },
      {
        title: 'Display Panels',
        description: 'LED & LCD laptop screens for all brands.',
        tag: 'Product',
        link: '/static/multisofts/shop/display-panels',
      },
      {
        title: 'Display Components',
        description: 'Internal display connectivity cables and inverters.',
        tag: 'Product',
        link: '/static/multisofts/shop/display-components',
      },
      {
        title: 'Batteries & Chargers',
        description: 'Quality-tested power solutions for laptops.',
        tag: 'Product',
        link: '/static/multisofts/shop/power-accessories',
      },
    ],
  },
  portfolio: {
    columns: 2,
    cards: [
      {
        title: 'Global Bank Integration',
        description:
          'A massive migration project involving millions of records and real-time processing.',
        tag: 'FinTech',
        link: '/case-study/bank',
      },
      {
        title: 'Healthcare Platform 2.0',
        description:
          'Modernizing legacy patient systems with a focus on accessibility and HIPAA compliance.',
        tag: 'HealthTech',
        link: '/case-study/healthcare',
      },
    ],
  },
} satisfies Record<string, CardGridProps>;
