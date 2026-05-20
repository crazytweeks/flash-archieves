import type { Metadata } from 'next';
import Image from 'next/image';
import { ContentBlock } from '@/components/ContentBlock';
import { FeatureSection } from '@/components/FeatureSection';
import { PremiumHero } from '@/components/PremiumHero';

export const metadata: Metadata = {
  title: 'Data Recovery Services in Bengaluru | Multisoft Solutions',
  description:
    'Professional data recovery for laptops, hard drives, and storage devices. Secure, expert extraction.',
};

export default function DataRecoveryPage() {
  const recoveryProcess = {
    title: 'Precision Recovery Flow',
    description:
      'We follow industry-standard security protocols to ensure your data is recovered safely and remains confidential.',
    variant: 'stacked' as const,
    columns: 3 as const,
    features: [
      {
        title: 'Diagnosis',
        text: 'We assess the physical or logical damage to determine the feasibility of recovery.',
      },
      {
        title: 'Clean Room Lab',
        text: 'Hardware-level recovery is performed in controlled environments to prevent contamination.',
      },
      {
        title: 'Secure Transfer',
        text: 'Your recovered data is transferred to a new, secure drive of your choice.',
      },
    ],
  };

  return (
    <main className="flex flex-col">
      <PremiumHero
        title="Recover Lost Data with Expert Support"
        subtitle="Professional data recovery from hard drives, SSDs, laptops, and damaged systems."
        variant="glass"
        padding="relaxed"
        media={{
          url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc48?q=80&w=2000&auto=format&fit=crop',
        }}
        ctas={[
          { label: 'Start Diagnosis', href: '/static/multisofts/contact', variant: 'primary' },
          { label: 'WhatsApp', href: 'https://wa.me/919036030200', variant: 'secondary' },
        ]}
      />

      <ContentBlock title="When Every Byte Matters">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center py-12">
          <div className="prose prose-lg dark:prose-invert">
            <p className="text-xl font-medium">
              At Multisoft Solutions, we understand that your data is your most valuable asset.
              Whether it's critical business files or priceless personal memories, we bring 25+
              years of expertise to get it back.
            </p>
            <h3>What We Handle:</h3>
            <ul>
              <li>HDD & SSD Physical Failures</li>
              <li>Accidental Formatting & Deletion</li>
              <li>Corrupted File Systems</li>
              <li>Liquid Damaged Devices</li>
              <li>Encrypted Partitions</li>
            </ul>
            <p className="mt-8 p-6 bg-surface border-l-4 border-accent rounded-r-3xl italic">
              "We maintain absolute data privacy. Your files are handled with the highest level of
              security and are nunca shared with third parties."
            </p>
          </div>
          <div className="aspect-square relative rounded-[4rem] overflow-hidden shadow-2xl ring-1 ring-divider">
            <Image
              src="https://images.unsplash.com/photo-1544197150-b99a580bb7a8?q=80&w=2070&auto=format&fit=crop"
              alt="Data Recovery Lab"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </ContentBlock>

      <div className="bg-surface/20 py-24">
        <FeatureSection {...recoveryProcess} />
      </div>

      <section className="py-24 px-6 text-center bg-background">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-4xl font-black mb-8 uppercase tracking-tighter">Secure Return</h2>
          <p className="text-xl opacity-70 mb-12">
            Once recovered, your data can be returned on a new drive, a password-protected cloud
            link, or directly into your repaired device.
          </p>
          <div className="flex flex-wrap justify-center gap-6">
            <div className="px-8 py-4 rounded-2xl bg-surface border border-divider font-black uppercase text-xs tracking-widest">
              Confidential
            </div>
            <div className="px-8 py-4 rounded-2xl bg-surface border border-divider font-black uppercase text-xs tracking-widest">
              Secure
            </div>
            <div className="px-8 py-4 rounded-2xl bg-surface border border-divider font-black uppercase text-xs tracking-widest">
              Professional
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
