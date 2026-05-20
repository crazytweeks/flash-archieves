import { Battery, Briefcase, Cpu, Globe, Layout, Settings } from 'lucide-react';
import type { Metadata } from 'next';

import { ContentBlock } from '@/components/ContentBlock';
import { IconFeatures } from '@/components/IconFeatures';
import { PremiumHero } from '@/components/PremiumHero';

export const metadata: Metadata = {
  title: 'Business & Bulk IT Support in Bengaluru | Multisoft Solutions',
  description:
    'On-demand business hardware support, bulk laptop setup, repairs, and IT assistance in Bengaluru.',
};

export default function BusinessITSupportPage() {
  const specializedServices = [
    {
      label: 'Bulk Setup',
      icon: Briefcase,
      description: 'OS imaging and configuration for 10-100+ systems.',
    },
    {
      label: 'Deployment',
      icon: Layout,
      description: 'On-site installation and network integration for offices.',
    },
    {
      label: 'Maintenance',
      icon: Settings,
      description: 'Periodic hardware audits and cleaning for large fleets.',
    },
    {
      label: 'Network',
      icon: Globe,
      description: 'Office network troubleshooting and infrastructure setup.',
    },
    {
      label: 'Hardware',
      icon: Cpu,
      description: 'Bulk RAM, SSD, and battery upgrades for all systems.',
    },
    {
      label: 'Asset recovery',
      icon: Battery,
      description: 'Testing and refurbishing of older corporate assets.',
    },
  ];

  return (
    <main className="flex flex-col">
      <PremiumHero
        title="Business & Bulk IT Support"
        subtitle="Professional, on-demand hardware services for offices, service centers, and institutions across Bengaluru."
        variant="glass"
        padding="relaxed"
        media={{
          url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2069&auto=format&fit=crop',
        }}
        ctas={[
          { label: 'Request Quote', href: '/static/multisofts/contact', variant: 'primary' },
          { label: 'WhatsApp Sales', href: 'https://wa.me/919036030200', variant: 'secondary' },
        ]}
      />

      <section className="py-24 bg-background">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black uppercase tracking-tighter mb-4">
              Enterprise Capabilities
            </h2>
            <p className="text-lg opacity-60">
              Reliability at scale. We specialize in handling high-volume hardware tasks with
              precision.
            </p>
          </div>
          <IconFeatures items={specializedServices} variant="card" columns={3} />
        </div>
      </section>

      <ContentBlock title="Tailored IT Solutions">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="prose prose-lg dark:prose-invert">
            <p className="text-xl font-medium">
              All our business services are provided on a per-request basis, ensuring you only pay
              for what you need without expensive monthly retainers.
            </p>
            <h3>Service Highlights:</h3>
            <ul>
              <li>Bulk OS Imaging (Windows/Linux/Mac)</li>
              <li>Office Desktop & Laptop System Deployment</li>
              <li>Network Troubleshooting & Wi-Fi Optimization</li>
              <li>On-site Hardware Diagnosis & Minor Repairs</li>
              <li>Pickup-based Bulk Chip-Level Repairs</li>
              <li>Spare Parts Supply for In-house IT Teams</li>
            </ul>
          </div>
          <div className="p-12 rounded-[3.5rem] bg-accent/5 border border-accent/20 shadow-2xl">
            <h3 className="text-3xl font-black mb-6 uppercase tracking-tight">How It Works</h3>
            <ol className="space-y-6 text-lg font-medium">
              <li className="flex gap-4">
                <span className="flex size-8 items-center justify-center rounded-full bg-accent text-white text-sm font-black shrink-0">
                  1
                </span>
                <span>Share your requirements (form/call/WhatsApp)</span>
              </li>
              <li className="flex gap-4">
                <span className="flex size-8 items-center justify-center rounded-full bg-accent text-white text-sm font-black shrink-0">
                  2
                </span>
                <span>We assess scope & feasibility</span>
              </li>
              <li className="flex gap-4">
                <span className="flex size-8 items-center justify-center rounded-full bg-accent text-white text-sm font-black shrink-0">
                  3
                </span>
                <span>Receive a detailed quote & timeline</span>
              </li>
              <li className="flex gap-4">
                <span className="flex size-8 items-center justify-center rounded-full bg-accent text-white text-sm font-black shrink-0">
                  4
                </span>
                <span>Work execution (On-site or Pickup)</span>
              </li>
              <li className="flex gap-4">
                <span className="flex size-8 items-center justify-center rounded-full bg-accent text-white text-sm font-black shrink-0">
                  5
                </span>
                <span>Rigorous testing & professional handover</span>
              </li>
            </ol>
          </div>
        </div>
      </ContentBlock>

      <section className="bg-primary py-32 px-6 text-white text-center mt-24">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-5xl font-black mb-8 uppercase tracking-tighter">
            Accelerate Your Office IT
          </h2>
          <p className="text-xl mb-12 opacity-80 leading-relaxed max-w-2xl mx-auto">
            Stop letting hardware issues slow down your operations. Partner with Bengaluru's trusted
            technical experts for professional bulk support.
          </p>
          <a
            href="/static/multisofts/contact"
            className="inline-block bg-white text-primary font-black uppercase tracking-widest px-12 py-6 rounded-full text-xl hover:scale-105 transition-transform shadow-2xl"
          >
            Request Business Quote
          </a>
        </div>
      </section>
    </main>
  );
}
