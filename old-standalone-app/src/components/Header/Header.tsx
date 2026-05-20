'use client';

import { Button, Dropdown, Label, Link } from '@heroui/react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import type React from 'react';
import { useState } from 'react';
import { type Theme, useTheme } from '../ThemeProvider';

export interface HeaderProps {
  logo?: React.ReactNode;
  navigationLinks?: { label: string; href: string }[];
  showCartIcon?: boolean;
  showThemeToggle?: boolean;
  showTitle?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  logo = <span className="text-xl font-bold tracking-tight">Multisoft</span>,
  navigationLinks = [
    { label: 'Shop', href: '/static/multisofts/shop' },
    { label: 'Services', href: '/static/multisofts/services' },
    { label: 'About', href: '/static/multisofts/about' },
    { label: 'Contact', href: '/static/multisofts/contact' },
  ],
  showThemeToggle = true,
  showTitle = false,
}) => {
  const { theme, setTheme } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();

  const isMultisoft = pathname?.startsWith('/static/multisofts');
  const prefix = isMultisoft ? '/static/multisofts' : '';

  const finalLinks = navigationLinks.map((link) => {
    // If it's the multisoft demo, rewrite default relative-looking links
    if (isMultisoft) {
      if (link.href === '/about') return { ...link, href: `${prefix}/about` };
      if (link.href === '/shop') return { ...link, href: `${prefix}/shop` };
      if (link.href === '/contact') return { ...link, href: `${prefix}/contact` };
      if (link.href === '/services') return { ...link, href: `${prefix}/services` };
    }
    return link;
  });

  return (
    <header className="sticky top-0 z-50 w-full border-b border-divider bg-background/80 px-6 py-4 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        {/* Logo */}
        <Link
          href={isMultisoft ? '/static/multisofts' : '/'}
          className="flex items-center gap-3 text-foreground no-underline font-bold"
        >
          {isMultisoft ? (
            <div className="flex items-center gap-3">
              <Image
                src="/assets/multisofts/logos/new logo.webp"
                alt="Multisoft Solutions"
                width={120}
                height={50}
                className="h-10 w-auto"
              />
              {showTitle && (
                <div className="hidden lg:flex flex-col leading-none">
                  <span className="text-lg font-black tracking-tight">Multisoft</span>
                  <span className="text-[10px] uppercase tracking-[0.3em] text-accent">
                    Solutions
                  </span>
                </div>
              )}
            </div>
          ) : (
            logo
          )}
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 md:flex">
          {finalLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-black uppercase tracking-widest text-foreground/60 transition-colors hover:text-accent"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-4">
          <Link
            href={isMultisoft ? '/static/multisofts/contact' : '/get-started'}
            className="hidden h-10 items-center justify-center rounded-xl bg-primary px-6 text-sm font-bold text-white shadow-lg md:inline-flex"
          >
            {isMultisoft ? 'Contact Us' : 'Get Started'}
          </Link>

          {showThemeToggle && (
            <Dropdown>
              <Dropdown.Trigger>
                <div className="flex size-9 cursor-pointer items-center justify-center rounded-xl bg-surface/50 text-xl shadow-inner transition-colors hover:bg-surface">
                  {theme === 'dark' ? '🌙' : theme === 'light' ? '☀️' : '🌓'}
                </div>
              </Dropdown.Trigger>
              <Dropdown.Popover>
                <Dropdown.Menu
                  onSelectionChange={(keys) => {
                    const selected = Array.from(keys)[0] as Theme;
                    if (selected) setTheme(selected);
                  }}
                  selectionMode="single"
                >
                  <Dropdown.Item id="light" textValue="Light">
                    <Label>Light</Label>
                  </Dropdown.Item>
                  <Dropdown.Item id="dark" textValue="Dark">
                    <Label>Dark</Label>
                  </Dropdown.Item>
                  <Dropdown.Item id="system" textValue="System">
                    <Label>System</Label>
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          )}

          {/* Mobile Menu Toggle */}
          <Button
            variant="ghost"
            className="size-9 p-0 md:hidden"
            onPress={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? '✕' : '☰'}
          </Button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="absolute left-0 top-full w-full border-b border-divider bg-background p-6 md:hidden">
          <nav className="flex flex-col gap-4">
            {finalLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-lg font-medium text-foreground/70"
                onPress={() => setIsMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <hr className="border-divider" />
            <Link
              href={isMultisoft ? '/static/multisofts/contact' : '/get-started'}
              className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-8 font-black uppercase tracking-widest text-white shadow-2xl"
            >
              {isMultisoft ? 'Contact Us' : 'Get Started'}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};
