import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ContactFunnel } from '@/components/ContactFunnel/ContactFunnel';
import { FeatureSection } from '@/components/FeatureSection';
import { HoursBlock } from '@/components/HoursBlock';
import { LocationBlock } from '@/components/LocationBlock';
import { PremiumHero } from '@/components/PremiumHero';

export const metadata: Metadata = {
  title: 'Contact Us | Multisoft Solutions - Laptop Repair & Services',
  description:
    'We help with laptop repairs, refurbished systems, and business hardware support across Bengaluru. Book a pickup or visit our center.',
};

export default function MultisoftContactPage() {
  const contactDetails = {
    title: 'Get In Touch',
    description: 'Visit our service center in JP Nagar or reach out via phone and email.',
    variant: 'grid' as const,
    features: [
      {
        title: 'Our Address',
        text: 'No.12, Brindavan, 1st Floor, 16th Cross, 20th Main, JP Nagar 5th Phase, Bengaluru - 560078',
      },
      {
        title: 'Phone & WhatsApp',
        text: '+91 90360 30200 / +91 80 4764 6703',
      },
      {
        title: 'Email Support',
        text: 'info@multisofts.com',
      },
    ],
  };

  const hours = [
    { days: 'Monday - Saturday', range: '10:30 AM - 8:30 PM' },
    { days: 'Sunday', range: 'Closed', closed: true },
  ];

  return (
    <main className="flex flex-col">
      <PremiumHero
        title="Contact Us"
        subtitle="We help with laptop repairs, refurbished systems, and business hardware support across Bengaluru."
        variant="glass"
        padding="relaxed"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 max-w-7xl mx-auto py-24 px-6 items-stretch">
        <div className="lg:col-span-5 flex flex-col gap-12">
          <FeatureSection {...contactDetails} columns={1} />
          <HoursBlock title="Service Hours" hours={hours} />
        </div>

        <div className="lg:col-span-7 h-full">
          <Suspense
            fallback={
              <div className="h-[600px] w-full bg-surface/20 animate-pulse rounded-[3rem]" />
            }
          >
            <ContactFunnel />
          </Suspense>
        </div>
      </div>

      <LocationBlock
        title="Visit Our Center"
        description="Centrally located in JP Nagar 5th Phase, our service center is equipped with advanced diagnostic labs and expert engineers."
        address="No.12, Brindavan, 1st Floor, 16th Cross, 20th Main, JP Nagar 5th Phase, Bengaluru - 560078"
        iframeUrl="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3889.029349364741!2d77.58579957593078!3d12.905834316314944!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae156b3e4f0ba3%3A0xea9df32b68dea5cb!2sMultisoft%20Solutions!5e0!3m2!1sen!2sin!4v1769106318493!5m2!1sen!2sin"
        variant="centered"
      />
    </main>
  );
}
