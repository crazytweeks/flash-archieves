import type { Metadata } from 'next';
import { ContentBlock } from '@/components/ContentBlock';
import { contentBlockData } from '@/components/ContentBlock/ContentBlock.data';
import { PremiumHero } from '@/components/PremiumHero';
import { seoHeadData } from '@/components/SEOHead/SEOHead.data';

export const metadata: Metadata = {
  title: seoHeadData.multisoft_terms.title,
  description: seoHeadData.multisoft_terms.description,
  keywords: seoHeadData.multisoft_terms.keywords,
};

export default function MultisoftTermsPage() {
  return (
    <main className="flex flex-col">
      <PremiumHero
        title="Terms of Service"
        subtitle="The legal framework for our services and interactions."
        variant="minimal"
        padding="tight"
      />
      <ContentBlock {...contentBlockData.multisoft_terms} />
    </main>
  );
}
