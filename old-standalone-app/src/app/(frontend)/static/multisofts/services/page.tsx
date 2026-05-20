import type { Metadata } from 'next';
import { CardGrid } from '@/components/CardGrid';
import { FeatureSection } from '@/components/FeatureSection';
import { featureSectionData } from '@/components/FeatureSection/FeatureSection.data';
import { PremiumHero } from '@/components/PremiumHero';
import { seoHeadData } from '@/components/SEOHead/SEOHead.data';

export const metadata: Metadata = {
  title: seoHeadData.multisoft_services.title,
  description: seoHeadData.multisoft_services.description,
  keywords: seoHeadData.multisoft_services.keywords,
};

export default function MultisoftServicesPage() {
  const serviceCategories = {
    columns: 2,
    cards: [
      {
        title: 'Laptop Service & Repair',
        description:
          'Doorstep pickup & drop across Bengaluru. From broken hinges to complex motherboard repairs, we handle all major brands.',
        image:
          'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?q=80&w=2070&auto=format&fit=crop',
        tag: 'Expertise',
        link: '/static/multisofts/services/laptop-service',
      },
      {
        title: 'Professional Data Recovery',
        description:
          'Recover lost data from dead hard drives, SSDs, and formatted systems with professional diagnostic tools.',
        image:
          'https://images.unsplash.com/photo-1558494949-ef010cbdcc4b?q=80&w=2034&auto=format&fit=crop',
        tag: 'Critical',
        link: '/static/multisofts/services/data-recovery',
      },
      {
        title: 'Component Upgrades',
        description:
          'RAM, SSD, and display upgrades to breathe new life into your existing laptop. Faster boot times, better multitasking.',
        image:
          'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?q=80&w=1974&auto=format&fit=crop',
        tag: 'Performance',
        link: '/static/multisofts/services/component-upgrades',
      },
      {
        title: 'Business & Bulk IT Support',
        description:
          'On-demand hardware setup, system deployments, and IT maintenance for offices and schools across Bengaluru.',
        image:
          'https://images.unsplash.com/photo-1581291518655-9503cc27a39c?q=80&w=2070&auto=format&fit=crop',
        tag: 'Enterprise',
        link: '/static/multisofts/services/business-it-support',
      },
    ],
  };

  return (
    <main className="flex flex-col">
      <PremiumHero
        title="Laptop Repair, Refurbishment & Enterprise IT Services"
        subtitle="From chip-level repairs to bulk spare parts and corporate AMC, Multisoft Solutions supports service centers and businesses across Bengaluru."
        variant="glass"
        padding="relaxed"
        align="center"
        ctas={[
          { label: 'Book Pickup', href: '/static/multisofts/contact', variant: 'primary' },
          { label: 'WhatsApp', href: 'https://wa.me/919036030200', variant: 'secondary' },
        ]}
      />

      <div className="py-24">
        <CardGrid {...serviceCategories} />
      </div>

      <FeatureSection {...featureSectionData.multisoft_main} />

      <section className="bg-primary py-24 px-6 text-white text-center">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-4xl font-bold mb-8 uppercase tracking-tighter">
            Need a Quick Estimate?
          </h2>
          <p className="text-xl mb-12 opacity-90 font-medium italic">
            "We diagnose first, then share transparent estimates before starting any repair work."
          </p>
          <a
            href="/static/multisofts/contact"
            className="inline-block bg-white text-primary font-black uppercase tracking-widest px-12 py-6 rounded-full text-xl hover:scale-105 transition-transform shadow-2xl"
          >
            Request Free Quote
          </a>
        </div>
      </section>
    </main>
  );
}
