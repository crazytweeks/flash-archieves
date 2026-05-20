import type { Metadata } from 'next';
import Image from 'next/image';
import { ContentBlock } from '@/components/ContentBlock';
import { FeatureSection } from '@/components/FeatureSection';
import { PremiumHero } from '@/components/PremiumHero';

export const metadata: Metadata = {
  title: 'Laptop Service & Repair in Bengaluru | Multisoft Solutions',
  description:
    'Professional laptop repair with doorstep pickup & delivery in Bengaluru. Diagnosis-first, transparent pricing.',
};

export default function LaptopServicePage() {
  const howItWorks = {
    title: 'How It Works',
    description:
      'Our streamlined process ensures your laptop is handled with professional care from pickup to delivery.',
    variant: 'grid' as const,
    columns: 3 as const,
    features: [
      {
        title: '1. Book Pickup',
        text: 'Share your details and preferred time via our online form or WhatsApp.',
      },
      {
        title: '2. Safe Collection',
        text: 'Our logistics partner collects your device safely from your doorstep.',
      },
      {
        title: '3. Professional Diagnosis',
        text: 'Our engineers assess the issue and share a transparent estimate.',
      },
      {
        title: '4. Expert Repair',
        text: 'We proceed with the repair only after your explicit approval.',
      },
      {
        title: '5. Quality Testing',
        text: 'Every repaired device undergoes rigorous stress testing.',
      },
      {
        title: '6. Doorstep Delivery',
        text: 'Safe return of your device with a detailed service report.',
      },
    ],
  };

  return (
    <main className="flex flex-col">
      <PremiumHero
        title="Laptop Service & Repair in Bengaluru"
        subtitle="Doorstep pickup & drop with professional diagnosis and transparent repair."
        variant="split"
        media={{
          url: 'https://images.unsplash.com/photo-1597733336794-12d05021d510?q=80&w=1974&auto=format&fit=crop',
        }}
        ctas={[
          { label: 'Book Pickup Now', href: '/static/multisofts/contact', variant: 'primary' },
          { label: 'WhatsApp Us', href: 'https://wa.me/919036030200', variant: 'secondary' },
        ]}
      />

      <ContentBlock title="Comprehensive Repair Solutions">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="prose prose-lg dark:prose-invert">
            <p className="text-xl font-medium">
              We provide comprehensive laptop repair services including motherboard, display,
              battery, keyboard, thermal, and power issues.
            </p>
            <p>
              Unlike standard repair shops, we specialize in{' '}
              <strong>Chip-Level motherboard repair</strong>. This means we can often save your
              expensive motherboard instead of just replacing it, saving you significantly on repair
              costs.
            </p>
            <ul>
              <li>Screen & Display Replacement</li>
              <li>Keyboard & Trackpad Repair</li>
              <li>Battery & Charging Port Service</li>
              <li>Motherboard & Logic Board Repair</li>
              <li>Thermal Cleaning & Fan Replacement</li>
              <li>Hinge & Body Fabrication</li>
            </ul>
          </div>
          <div className="rounded-[3rem] overflow-hidden shadow-2xl ring-1 ring-divider relative aspect-video md:aspect-auto h-full">
            <Image
              src="https://images.unsplash.com/photo-1517055727192-f43801ef011c?q=80&w=2048&auto=format&fit=crop"
              alt="Laptop Repair"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </ContentBlock>

      <div className="bg-surface/30 py-24">
        <FeatureSection {...howItWorks} />
      </div>

      <section className="py-24 px-6 text-center bg-background">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-4xl font-black mb-6 uppercase tracking-tight">
            Technical Turnaround
          </h2>
          <p className="text-2xl font-bold text-accent mb-12 italic">
            "Most repairs are completed within 2–4 business days after diagnosis."
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className="p-8 rounded-3xl bg-surface border border-divider">
              <h3 className="text-lg font-black mb-2 uppercase tracking-widest text-primary">
                Diagnosis
              </h3>
              <p className="opacity-60 font-medium">
                Same-day or next-day assessment after pickup.
              </p>
            </div>
            <div className="p-8 rounded-3xl bg-surface border border-divider">
              <h3 className="text-lg font-black mb-2 uppercase tracking-widest text-primary">
                Approval
              </h3>
              <p className="opacity-60 font-medium">
                Work starts immediately after your confirmation.
              </p>
            </div>
            <div className="p-8 rounded-3xl bg-surface border border-divider">
              <h3 className="text-lg font-black mb-2 uppercase tracking-widest text-primary">
                Testing
              </h3>
              <p className="opacity-60 font-medium">Minimum 4-hour stress test before dispatch.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
