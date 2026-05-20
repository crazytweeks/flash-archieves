'use client';

import { Link, Separator } from '@heroui/react';
import Image from 'next/image';
import type React from 'react';

export interface FooterProps {
  companyInfo?: {
    name: string;
    description: string;
    address: string;
    email: string;
  };
  columns?: {
    title: string;
    links: { label: string; href: string }[];
  }[];
  socialLinks?: { icon: string; href: string }[];
}

export const Footer: React.FC<FooterProps> = ({
  companyInfo = {
    name: 'Multisoft Solutions',
    description: 'Premier IT hardware and chip-level service provider in Bengaluru since 1996.',
    address: 'No.12, Brindavan, JP Nagar 5th Phase, Bengaluru - 560078',
    email: 'info@multisofts.com',
  },
  columns = [
    {
      title: 'Shop',
      links: [
        { label: 'Refurbished Laptops', href: '/static/multisofts/shop' },
        { label: 'Motherboards', href: '/static/multisofts/shop' },
        { label: 'Screens & Panels', href: '/static/multisofts/shop' },
        { label: 'Batteries & Adapters', href: '/static/multisofts/shop' },
      ],
    },
    {
      title: 'Services',
      links: [
        { label: 'Chip-Level Repair', href: '/static/multisofts/services' },
        { label: 'Corporate AMC', href: '/static/multisofts/services' },
        { label: 'Data Recovery', href: '/static/multisofts/services' },
        { label: 'On-Site Support', href: '/static/multisofts/services' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About Us', href: '/static/multisofts/about' },
        { label: 'Contact Us', href: '/static/multisofts/contact' },
        { label: 'Warranty Policy', href: '/static/multisofts/policies/warranty' },
        { label: 'Privacy Policy', href: '/static/multisofts/policies/privacy-policy' },
        { label: 'Terms and Conditions', href: '/static/multisofts/policies/terms' },
        { label: 'Returns and Refunds', href: '/static/multisofts/policies/returns' },
      ],
    },
  ],
  socialLinks = [
    { icon: '𝕏', href: '#' },
    { icon: '📸', href: '#' },
    { icon: '💼', href: '#' },
    { icon: '🐙', href: '#' },
  ],
}) => {
  return (
    <footer className="w-full border-t border-divider bg-background px-6 py-24 text-foreground">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-16 md:grid-cols-2 lg:grid-cols-5">
          {/* Company Column */}
          <div className="lg:col-span-2">
            <div className="mb-8 flex items-center gap-3">
              <Image
                src="/assets/multisofts/logos/new logo.webp"
                alt="Multisoft Solutions"
                width={40}
                height={40}
                className="h-10 w-auto"
              />
              <div className="flex flex-col leading-none">
                <span className="text-xl font-black tracking-tight">Multisoft</span>
                <span className="text-xs uppercase tracking-[0.3em] text-accent">Solutions</span>
              </div>
            </div>
            <p className="mb-8 max-w-xs text-lg font-medium text-foreground/60">
              {companyInfo.description}
            </p>
            <div className="flex gap-4">
              {socialLinks.map((social) => (
                <Link
                  key={`${social.icon}-${social.href}`}
                  href={social.href}
                  className="flex size-10 items-center justify-center rounded-full bg-foreground/5 text-xl transition-colors hover:bg-foreground/10"
                >
                  {social.icon}
                </Link>
              ))}
            </div>
          </div>

          {/* Links Columns */}
          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="mb-6 text-sm font-semibold uppercase tracking-wider text-foreground/40">
                {column.title}
              </h3>
              <ul className="flex flex-col gap-4">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-foreground/60 no-underline transition-colors hover:text-foreground hover:translate-x-1 duration-200"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <Separator className="my-12 opacity-50" />

        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <p className="text-sm text-foreground/40">
            © {new Date().getFullYear()} {companyInfo.name}. All rights reserved.
          </p>
          <div className="flex flex-col md:flex-row items-center gap-6">
            <p className="text-sm text-foreground/40">{companyInfo.email}</p>
            <p className="text-sm text-foreground/40">{companyInfo.address}</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
