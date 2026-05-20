export interface Product {
  id: string;
  name: string;
  brand: string;
  model?: string;
  specs: {
    processor?: string;
    generation?: string;
    graphics?: string;
    ram: string;
    storage: string;
    screen: string;
    features?: string[];
  };
  price: string;
  category: 'laptops' | 'monitors' | 'motherboards' | 'accessories';
  stockStatus: 'in-stock' | 'out-of-stock' | 'pre-book';
  image: string;
  description: string;
}

export const products: Product[] = [
  // APPLE MACBOOK
  {
    id: 'apple-mbp-a1990-i9',
    name: 'Apple MacBook Pro A1990',
    brand: 'Apple',
    model: 'A1990',
    specs: {
      processor: 'Intel Core i9',
      generation: '9th',
      graphics: '4GB Graphics',
      ram: '16GB',
      storage: '512GB SSD',
      screen: '15" Retina Screen',
    },
    price: '₹33,000+',
    category: 'laptops',
    stockStatus: 'in-stock',
    image:
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=1926&auto=format&fit=crop',
    description: 'High-performance enterprise laptop with 9th Gen Core i9 and dedicated graphics.',
  },
  {
    id: 'apple-mbp-a2141-touchbar',
    name: 'Apple MacBook Pro A2141 Touch Bar',
    brand: 'Apple',
    model: 'A2141',
    specs: {
      processor: 'Intel Core i7',
      generation: '9th',
      graphics: '4GB Graphics',
      ram: '16GB',
      storage: '512GB SSD',
      screen: '16" Screen',
      features: ['Webcam', 'Battery', 'Adapter'],
    },
    price: '₹32,000+',
    category: 'laptops',
    stockStatus: 'in-stock',
    image:
      'https://images.unsplash.com/photo-1611186871348-b1ec696e5237?q=80&w=2070&auto=format&fit=crop',
    description: 'Professional workstation with 16-inch display and Touch Bar functionality.',
  },
  {
    id: 'apple-mbp-a2251-touchbar',
    name: 'Apple MacBook Pro A2251 Touch Bar',
    brand: 'Apple',
    model: 'A2251',
    specs: {
      processor: 'Intel Core i7',
      generation: '10th',
      ram: '32GB',
      storage: '512GB SSD',
      screen: '13" Retina Screen',
      features: ['Webcam', 'Battery', 'Adapter'],
    },
    price: '₹29,000+',
    category: 'laptops',
    stockStatus: 'in-stock',
    image:
      'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?q=80&w=1887&auto=format&fit=crop',
    description: 'Compact 13-inch MacBook Pro with 10th Gen Core i7 and massive 32GB RAM.',
  },
  {
    id: 'apple-mbp-a1708-i7-16gb',
    name: 'Apple MacBook Pro A1708 (i7/16GB)',
    brand: 'Apple',
    model: 'A1708',
    specs: {
      processor: 'Intel Core i7',
      generation: '7th',
      ram: '16GB',
      storage: '512GB SSD',
      screen: '13" Retina Screen',
      features: ['Webcam', 'Battery', 'Adapter'],
    },
    price: '₹18,500+',
    category: 'laptops',
    stockStatus: 'in-stock',
    image:
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=2071&auto=format&fit=crop',
    description: 'Reliable 13-inch MacBook Pro for professional tasks and development.',
  },
  // TOSHIBA
  {
    id: 'toshiba-portege-x40j-i7-16gb-512',
    name: 'Toshiba Portege X40-J',
    brand: 'Toshiba',
    model: 'X40-J',
    specs: {
      processor: 'Intel Core i7',
      generation: '11th',
      ram: '16GB',
      storage: '512GB SSD',
      screen: '14" Screen',
      features: ['Webcam', 'Battery', 'Adapter'],
    },
    price: '₹23,000+',
    category: 'laptops',
    stockStatus: 'in-stock',
    image:
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=2070&auto=format&fit=crop',
    description: 'Ultra-portable business laptop with 11th Gen Core i7 and reliable Toshiba build.',
  },
  // DELL
  {
    id: 'dell-latitude-7420-i7-32gb-512',
    name: 'Dell Latitude 7420 (i7/32GB)',
    brand: 'Dell',
    model: '7420',
    specs: {
      processor: 'Intel Core i7',
      generation: '11th',
      ram: '32GB',
      storage: '512GB SSD',
      screen: '14" Screen',
      features: ['Webcam', 'Battery', 'Adapter'],
    },
    price: '₹31,000+',
    category: 'laptops',
    stockStatus: 'in-stock',
    image:
      'https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?q=80&w=2072&auto=format&fit=crop',
    description: 'Top-tier Dell business laptop with 11th Gen Core i7 and 32GB RAM.',
  },
  {
    id: 'dell-latitude-7410-i7-32gb-512',
    name: 'Dell Latitude 7410 (i7/32GB)',
    brand: 'Dell',
    model: '7410',
    specs: {
      processor: 'Intel Core i7',
      generation: '10th',
      ram: '32GB',
      storage: '512GB SSD',
      screen: '14" Screen',
      features: ['Webcam', 'Battery', 'Adapter'],
    },
    price: '₹27,500+',
    category: 'laptops',
    stockStatus: 'in-stock',
    image:
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?q=80&w=2089&auto=format&fit=crop',
    description:
      'Premium business laptop with sleek design and powerful multitasking capabilities.',
  },
  {
    id: 'dell-latitude-7490-i5-16gb-512',
    name: 'Dell Latitude 7490 (i5/16GB)',
    brand: 'Dell',
    model: '7490',
    specs: {
      processor: 'Intel Core i5',
      generation: '8th',
      ram: '16GB',
      storage: '512GB SSD',
      screen: '14" Screen',
      features: ['Webcam', 'Battery', 'Adapter'],
    },
    price: '₹21,500+',
    category: 'laptops',
    stockStatus: 'in-stock',
    image:
      'https://images.unsplash.com/photo-1511385348-a52b4a160dc2?q=80&w=2007&auto=format&fit=crop',
    description: 'Reliable and durable Dell Latitude for students and working professionals.',
  },
  // LENOVO
  {
    id: 'lenovo-thinkpad-t490-i7-16gb-512',
    name: 'Lenovo ThinkPad T490 (i7/16GB)',
    brand: 'Lenovo',
    model: 'T490',
    specs: {
      processor: 'Intel Core i7',
      generation: '8th',
      ram: '16GB',
      storage: '512GB SSD',
      screen: '14" Screen',
      features: ['Webcam', 'Battery', 'Adapter'],
    },
    price: '₹23,000+',
    category: 'laptops',
    stockStatus: 'in-stock',
    image:
      'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?q=80&w=1887&auto=format&fit=crop',
    description: 'Legendary ThinkPad reliability with Core i7 performance and signature keyboard.',
  },
  {
    id: 'lenovo-thinkpad-l480-i5-16gb-512',
    name: 'Lenovo ThinkPad L480 (i5/16GB)',
    brand: 'Lenovo',
    model: 'L480',
    specs: {
      processor: 'Intel Core i5',
      generation: '8th',
      ram: '16GB',
      storage: '512GB SSD',
      screen: '14" Screen',
      features: ['Webcam', 'Battery', 'Adapter'],
    },
    price: '₹18,000+',
    category: 'laptops',
    stockStatus: 'in-stock',
    image:
      'https://images.unsplash.com/photo-1525547718571-03b05761ad91?q=80&w=1964&auto=format&fit=crop',
    description: 'Value-focused ThinkPad with great performance and essential business features.',
  },
];
