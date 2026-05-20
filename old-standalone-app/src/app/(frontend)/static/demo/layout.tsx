import Link from 'next/link';
import type React from 'react';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';

export default function MultisoftLayout({ children }: { children: React.ReactNode }) {
  const multisoftLinks = [
    { label: 'Solutions', href: '/static/demo/solutions' },
    { label: 'About', href: '/static/demo/about' },
    { label: 'Contact', href: '/static/demo/contact' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground transition-colors duration-300">
      <Header
        logo={
          <Link href="/static/demo" className="text-xl font-bold tracking-tight text-foreground">
            Multisoft (Demo)
          </Link>
        }
        navigationLinks={multisoftLinks}
      />
      <main className="flex-grow">{children}</main>
      <Footer />
    </div>
  );
}
