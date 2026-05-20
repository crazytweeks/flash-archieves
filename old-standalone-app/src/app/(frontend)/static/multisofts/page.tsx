import type { Metadata } from 'next';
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
import { seoHeadData } from '@/components/SEOHead/SEOHead.data';
import { Testimonials } from '@/components/Testimonials';
import { getGoogleTestimonials } from '@/utilities/getTestimonials';

export const metadata: Metadata = {
  title: seoHeadData.multisoft_home.title,
  description: seoHeadData.multisoft_home.description,
  keywords: seoHeadData.multisoft_home.keywords,
};
export default async function Page() {
  const testimonials = getGoogleTestimonials({ minRating: 4 });

  return (
    <main className="flex flex-col">
      <PremiumHero {...premiumHeroData.multisoft_main} />

      <div className="bg-surface/30 py-4">
        <IconFeatures {...iconFeaturesData.trust_indicators} />
      </div>

      <CardGrid {...cardGridData.multisoft_main} />

      <FeatureSection {...featureSectionData.multisoft_main} />

      <Testimonials
        title="What Our Customers Say"
        subtitle="Real reviews from our Google Business profile."
        testimonials={testimonials}
        design="marquee"
        marqueeSpeedSeconds={100}
        maxContentLength={150}
      />

      <Marquee {...marqueeData.multisoft_clients} />

      <div className="bg-surface/20">
        <Quote {...quoteData.multisoft_ceo} />
      </div>

      <NewsletterSignup {...newsletterSignupData.multisoft_newsletter} />
    </main>
  );
}
