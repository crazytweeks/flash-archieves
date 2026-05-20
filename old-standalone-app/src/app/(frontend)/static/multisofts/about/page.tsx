import { Award, MapPin, ShieldCheck, Users, Zap } from 'lucide-react';
import type { Metadata } from 'next';
import { CardGrid } from '@/components/CardGrid';
import { ContentBlock } from '@/components/ContentBlock';
import { FeatureSection } from '@/components/FeatureSection';
import { HoursBlock } from '@/components/HoursBlock';
import { IconFeatures } from '@/components/IconFeatures';
import { LocationBlock } from '@/components/LocationBlock';
import { PremiumHero } from '@/components/PremiumHero';
import { TeamGrid } from '@/components/TeamGrid';

export const metadata: Metadata = {
  title: 'About Multisoft Solutions | 25+ Years of Hardware Excellence',
  description:
    'Founded in 1997 by Vinay BS and Uday BS, Multisoft Solutions is a Bengaluru-based IT hardware company specializing in refurbished laptops and repair services.',
};

export default function MultisoftAboutPage() {
  const differentiatingFeatures = [
    {
      label: '25+ Years Experience',
      icon: Award,
      text: 'Engineering trust since 1997 with technical excellence.',
    },
    {
      label: 'Chip-Level Expertise',
      icon: Zap,
      text: 'Advanced diagnostic and repair capabilities for motherboards.',
    },
    {
      label: 'Quality Tested',
      icon: ShieldCheck,
      text: 'Every refurbished system undergoes rigorous performance checks.',
    },
    {
      label: 'Local Logistics',
      icon: MapPin,
      text: 'Doorstep pickup and drop across all major Bengaluru areas.',
    },
    {
      label: 'Trusted Partner',
      icon: Users,
      text: 'Reliable backend support for service partners and businesses.',
    },
  ];

  const serviceCards = {
    columns: 3,
    cards: [
      {
        title: 'Refurbished Systems',
        description: 'Certified laptops and desktops with testing warranty.',
        image:
          'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=2070&auto=format&fit=crop',
        tag: 'Inventory',
      },
      {
        title: 'Laptop Repair',
        description: 'Professional hardware fixes with pickup & drop.',
        image:
          'https://images.unsplash.com/photo-1597733336794-12d05021d510?q=80&w=1974&auto=format&fit=crop',
        tag: 'Technical',
      },
      {
        title: 'Data Recovery',
        description: 'Secure extraction from failed or formatted media.',
        image:
          'https://images.unsplash.com/photo-1558494949-ef010cbdcc4b?q=80&w=2034&auto=format&fit=crop',
        tag: 'Critical',
      },
    ],
  };

  const teamMembers = [
    { name: 'Vinay BS', role: 'Co-Founder', image: '/assets/multisofts/team/Women Team.jpg' },
    { name: 'Uday BS', role: 'Co-Founder', image: '/assets/multisofts/team/Women Team.jpg' },
    {
      name: 'Support Specialists',
      role: 'Technical Team',
      image: '/assets/multisofts/team/Women Team.jpg',
    },
  ];

  return (
    <main className="flex flex-col">
      <PremiumHero
        title="25+ Years of Hardware Excellence in Bengaluru"
        subtitle="Founded in 1997 by Vinay BS and Uday BS, Multisoft Solutions is a Bengaluru-based IT hardware company specializing in refurbished laptops, laptop spare parts, and professional repair services."
        variant="glass"
        padding="relaxed"
      />

      <ContentBlock title="Our Story">
        <div className="prose prose-xl dark:prose-invert max-w-4xl mx-auto text-center leading-relaxed">
          <p>
            Founded in 1997, Multisoft Solutions began as a small hardware service initiative in
            Bengaluru with a clear mission — to provide dependable IT hardware solutions through
            technical excellence and honest service.
          </p>
          <p>
            Over the last two decades, under the guidance of <strong>Vinay BS and Uday BS</strong>,
            the company has grown into a trusted name for refurbished laptops, laptop spare parts,
            and advanced repair services.
          </p>
          <p>
            What started as a service center has evolved into a complete hardware solutions partner
            for individuals, service centers, and businesses across Bengaluru.
          </p>
          <p>
            Today, Multisoft Solutions stands for{' '}
            <strong>
              diagnosis-first repairs, quality-tested refurbished systems, and transparent customer
              engagement
            </strong>
            .
          </p>
        </div>
      </ContentBlock>

      <section className="bg-surface/30 py-24">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <h2 className="text-4xl font-black mb-16 uppercase tracking-tighter">
            What Makes Us Different
          </h2>
          <IconFeatures items={differentiatingFeatures} variant="card" columns={3} />
        </div>
      </section>

      <section className="py-24">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <h2 className="text-4xl font-black mb-16 uppercase tracking-tighter">What We Do Today</h2>
          <CardGrid {...serviceCards} />
        </div>
      </section>

      <TeamGrid
        title="Our People, Our Strength"
        description="Multisoft Solutions is powered by a team of experienced technicians, quality engineers, and support professionals who ensure every device meets performance and reliability standards."
        members={teamMembers}
        variant="card"
      />

      <LocationBlock
        title="Our Center"
        description="Serving Bengaluru with doorstep pickup & drop for laptop services."
        address="No.12, Brindavan, 1st Floor, 16th Cross, 20th Main, JP Nagar 5th Phase, Bengaluru - 560078"
        iframeUrl="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3889.029349364741!2d77.58579957593078!3d12.905834316314944!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae156b3e4f0ba3%3A0xea9df32b68dea5cb!2sMultisoft%20Solutions!5e0!3m2!1sen!2sin!4v1769106318493!5m2!1sen!2sin"
        variant="image-right"
      />

      <div className="mx-auto max-w-xl pb-24 px-6 w-full">
        <HoursBlock
          title="Business Hours"
          hours={[
            { days: 'Monday - Friday', range: '10:00 AM - 7:00 PM' },
            { days: 'Saturday', range: '10:00 AM - 6:00 PM' },
            { days: 'Sunday', range: 'Closed', closed: true },
          ]}
        />
      </div>

      <FeatureSection
        title="Looking for Reliable IT Hardware Solutions?"
        description="From refurbished laptops to professional repairs and bulk business support, Multisoft Solutions is your trusted hardware partner in Bengaluru."
        features={[]}
        ctas={[
          { label: 'Book Pickup', href: '/static/multisofts/contact', variant: 'primary' },
          { label: 'Shop Products', href: '/shop', variant: 'secondary' },
          { label: 'Contact Us', href: '/static/multisofts/contact', variant: 'ghost' },
        ]}
      />
    </main>
  );
}
