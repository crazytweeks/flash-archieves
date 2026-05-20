import type { Metadata } from 'next';
import { ContentBlock } from '@/components/ContentBlock';
import { contentBlockData } from '@/components/ContentBlock/ContentBlock.data';
import { PremiumHero } from '@/components/PremiumHero';
import { seoHeadData } from '@/components/SEOHead/SEOHead.data';

export const metadata: Metadata = {
  title: seoHeadData.multisoft_returns.title,
  description: seoHeadData.multisoft_returns.description,
  keywords: seoHeadData.multisoft_returns.keywords,
};

export default function MultisoftReturnsPage() {
  return (
    <main className="flex flex-col">
      <PremiumHero
        title="Return & Refund Policy"
        subtitle="Transparent policies for spare parts and refurbished hardware."
        variant="minimal"
        padding="tight"
      />
      <ContentBlock {...contentBlockData.multisoft_returns} />
    </main>
  );
}
