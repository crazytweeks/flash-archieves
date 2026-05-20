import type { Metadata } from 'next';
import { CardGrid } from '@/components/CardGrid';
import { ContentBlock } from '@/components/ContentBlock';
import { PremiumHero } from '@/components/PremiumHero';

export const metadata: Metadata = {
  title: 'Laptop Component Upgrades in Bengaluru | Multisoft Solutions',
  description:
    'Upgrade RAM, SSD, displays and batteries for faster laptops. Professional installation with warranty.',
};

export default function ComponentUpgradesPage() {
  const upgradeOptions = {
    columns: 3,
    cards: [
      {
        title: 'RAM Expansion',
        description:
          'Reduce lag and boost multitasking by increasing your system memory. DDR4/DDR5 options available.',
        image:
          'https://images.unsplash.com/photo-1591439657448-9f4b9ce43db4?q=80&w=2070&auto=format&fit=crop',
        tag: 'Speed',
      },
      {
        title: 'SSD Transformation',
        description:
          'Replace slow HDDs with high-speed NVMe or SATA SSDs for 10x faster boot and loading times.',
        image:
          'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?q=80&w=2070&auto=format&fit=crop',
        tag: 'Reliability',
      },
      {
        title: 'Display & Battery',
        description:
          'Upgrade to high-resolution IPS displays or replace failing batteries with genuine components.',
        image:
          'https://images.unsplash.com/photo-1588508065123-287b28e003db?q=80&w=1974&auto=format&fit=crop',
        tag: 'Longevity',
      },
    ],
  };

  return (
    <main className="flex flex-col">
      <PremiumHero
        title="Laptop Component Upgrades"
        subtitle="Breath new life into your existing device with high-performance hardware upgrades."
        variant="split"
        media={{
          url: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?q=80&w=1974&auto=format&fit=crop',
        }}
        ctas={[
          { label: 'Check Compatibility', href: '/static/multisofts/contact', variant: 'primary' },
          { label: 'WhatsApp', href: 'https://wa.me/919036030200', variant: 'secondary' },
        ]}
      />

      <section className="py-24 bg-background">
        <div className="mx-auto max-w-7xl px-6 text-center mb-16">
          <h2 className="text-4xl font-black uppercase tracking-tighter mb-4">Upgrade Path</h2>
          <p className="text-lg opacity-60 max-w-2xl mx-auto">
            We use only tested, high-grade components from trusted brands to ensure your upgrade is
            stable and long-lasting.
          </p>
        </div>
        <CardGrid {...upgradeOptions} />
      </section>

      <ContentBlock title="Why Upgrade?">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="prose prose-lg dark:prose-invert">
            <p>
              Most laptops sold in the last 5-7 years can perform like modern machines with just two
              simple upgrades: <strong>RAM</strong> and an <strong>SSD</strong>.
            </p>
            <ul>
              <li>
                <strong>Cost Effective</strong>: fraction of the cost of a new laptop.
              </li>
              <li>
                <strong>Faster Performance</strong>: instant app launches and smooth multitasking.
              </li>
              <li>
                <strong>Reliable</strong>: modern SSDs are more durable than mechanical hard drives.
              </li>
              <li>
                <strong>Environmentally Friendly</strong>: extend the life of your device and reduce
                e-waste.
              </li>
            </ul>
          </div>
          <div className="p-10 rounded-[3rem] bg-surface/50 border border-divider shadow-inner flex flex-col justify-center">
            <h3 className="text-2xl font-black mb-4 uppercase tracking-tight">Diagnosis First</h3>
            <p className="text-lg opacity-70">
              We assess your current hardware and usage patterns to recommend the most impactful
              upgrades for your specific needs. No unnecessary upsells.
            </p>
          </div>
        </div>
      </ContentBlock>

      <section className="bg-accent py-24 px-6 text-white text-center mt-12">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-4xl font-black mb-6 uppercase tracking-tight">Ready for a Boost?</h2>
          <p className="text-xl mb-12 opacity-90">
            Visit us for a free compatibility check and instant upgrade quote.
          </p>
          <a
            href="/static/multisofts/contact"
            className="inline-block bg-white text-accent font-black uppercase tracking-widest px-12 py-6 rounded-full text-xl hover:scale-105 transition-transform shadow-2xl"
          >
            Enquire Now
          </a>
        </div>
      </section>
    </main>
  );
}
