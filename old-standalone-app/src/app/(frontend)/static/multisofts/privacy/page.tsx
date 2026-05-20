import type { Metadata } from 'next';
import { ContentBlock } from '@/components/ContentBlock';
import { contentBlockData } from '@/components/ContentBlock/ContentBlock.data';
import { PremiumHero } from '@/components/PremiumHero';
import { seoHeadData } from '@/components/SEOHead/SEOHead.data';

export const metadata: Metadata = {
  title: seoHeadData.multisoft_privacy.title,
  description: seoHeadData.multisoft_privacy.description,
  keywords: seoHeadData.multisoft_privacy.keywords,
};

export default function MultisoftPrivacyPage() {
  return (
    <main className="flex flex-col">
      <PremiumHero
        title="Privacy Policy"
        subtitle="How we protect your data at Multisoft Solutions"
        variant="minimal"
        padding="tight"
      />
      <ContentBlock {...contentBlockData.multisoft_privacy} />
    </main>
  );
}
