import { CardGrid } from '@/components/CardGrid';
import { cardGridData } from '@/components/CardGrid/CardGrid.data';
import { FeatureSection } from '@/components/FeatureSection';
import { featureSectionData } from '@/components/FeatureSection/FeatureSection.data';
import { IconFeatures } from '@/components/IconFeatures';
import { iconFeaturesData } from '@/components/IconFeatures/IconFeatures.data';
import { Marquee } from '@/components/Marquee';
import { marqueeData } from '@/components/Marquee/Marquee.data';
import { NewsletterSignup } from '@/components/NewsletterSignup';
import { newsletterSignupData } from '@/components/NewsletterSignup/NewsletterSignup.data';
import { PremiumHero } from '@/components/PremiumHero';
import { premiumHeroData } from '@/components/PremiumHero/PremiumHero.data';
import { Quote } from '@/components/Quote';
import { quoteData } from '@/components/Quote/Quote.data';
import { SEOHead } from '@/components/SEOHead';
import { seoHeadData } from '@/components/SEOHead/SEOHead.data';

export default function MultisoftHomePage() {
  return (
    <main className="flex flex-col">
      <SEOHead {...seoHeadData.multisoft_home} />

      <PremiumHero {...premiumHeroData.multisoft_main} />

      <div className="bg-surface/30 py-4">
        <IconFeatures {...iconFeaturesData.trust_indicators} />
      </div>

      <Marquee {...marqueeData.multisoft_clients} />

      <FeatureSection {...featureSectionData.multisoft_main} />

      <CardGrid {...cardGridData.multisoft_main} />

      <div className="bg-surface/20">
        <Quote {...quoteData.multisoft_ceo} />
      </div>

      <NewsletterSignup {...newsletterSignupData.multisoft_newsletter} />
    </main>
  );
}
