import type { Metadata } from 'next/types';
import { ArchiveBlock } from '@/components/ArchiveBlock';
import { seoHeadData } from '@/components/SEOHead/SEOHead.data';
import { products } from '@/data/products.data';

export const metadata: Metadata = {
  title: seoHeadData.multisoft_shop.title,
  description: seoHeadData.multisoft_shop.description,
  keywords: seoHeadData.multisoft_shop.keywords,
};

export default function MultisoftShopPage() {
  return (
    <main className="flex flex-col">
      <ArchiveBlock
        title="Hardware Catalog"
        categories={[
          { id: 'laptops', label: 'Refurbished Laptops' },
          { id: 'monitors', label: 'Monitors' },
          { id: 'motherboards', label: 'Motherboards' },
          { id: 'accessories', label: 'Accessories' },
        ]}
        items={products as unknown as Record<string, unknown>[]}
      />

      <section className="bg-primary/5 py-12 px-6">
        <div className="mx-auto max-w-7xl text-center">
          <h2 className="text-3xl font-bold mb-4">India-Wide Shipping</h2>
          <p className="text-lg opacity-70">
            We securely pack and ship all spare parts and laptops across India via reliable courier
            partners.
          </p>
        </div>
      </section>
    </main>
  );
}
