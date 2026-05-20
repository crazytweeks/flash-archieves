import type React from 'react';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import './styles.css';

export default function MultisoftsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}
