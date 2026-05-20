import type { Metadata } from 'next';
import { ContentBlock } from '@/components/ContentBlock';
import { contentBlockData } from '@/components/ContentBlock/ContentBlock.data';
import { PremiumHero } from '@/components/PremiumHero';
import { seoHeadData } from '@/components/SEOHead/SEOHead.data';

export const metadata: Metadata = {
  title: seoHeadData.multisoft_warranty.title,
  description: seoHeadData.multisoft_warranty.description,
  keywords: seoHeadData.multisoft_warranty.keywords,
};

export default function MultisoftWarrantyPage() {
  return (
    <main className="flex flex-col">
      <PremiumHero
        title="Warranty Policy"
        subtitle="Confidence in every repair and refurbish."
        variant="minimal"
        padding="tight"
      />
      <ContentBlock {...contentBlockData.multisoft_warranty} />
    </main>
  );
}
