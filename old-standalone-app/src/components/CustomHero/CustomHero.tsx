'use client';

import { Link, Surface } from '@heroui/react';
import Image from 'next/image';
import type React from 'react';

export interface CustomHeroProps {
  title: string;
  subtitle?: string;
  richText?: string;
  media?: { url: string };
  actions?: { label: string; href: string; variant?: string }[];
  align?: 'left' | 'center';
}

export const CustomHero: React.FC<CustomHeroProps> = ({
  title,
  subtitle,
  richText,
  media,
  actions = [],
  align = 'left',
}) => {
  return (
    <section className="relative overflow-hidden bg-background py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div
          className={`grid grid-cols-1 gap-16 lg:grid-cols-2 lg:items-center ${align === 'center' ? 'text-center' : ''}`}
        >
          <div className="flex flex-col gap-8">
            <h1 className="text-5xl font-black tracking-tighter md:text-7xl">{title}</h1>
            {subtitle && (
              <p className="text-xl font-bold text-foreground/60 md:text-2xl">{subtitle}</p>
            )}
            {richText && (
              <div
                className="prose prose-invert max-w-none text-lg opacity-70"
                // biome-ignore lint/security/noDangerouslySetInnerHtml: content is trusted from props
                dangerouslySetInnerHTML={{ __html: richText }}
              />
            )}

            <div className="flex flex-wrap gap-4">
              {actions.map((action, i) => (
                <Link
                  key={action.label}
                  href={action.href}
                  className={`inline-flex h-12 items-center justify-center rounded-xl px-10 text-lg font-black uppercase tracking-widest transition-transform hover:scale-105 active:scale-95 shadow-2xl ${
                    action.variant === 'secondary'
                      ? 'bg-secondary text-foreground'
                      : 'bg-primary text-white'
                  }`}
                >
                  {action.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="relative">
            {media?.url && (
              <Surface
                className="h-full w-full overflow-hidden rounded-[3rem] shadow-2xl ring-1 ring-divider"
                variant="secondary"
              >
                <Image src={media.url || ''} alt="" fill className="object-cover" />
              </Surface>
            )}
            <div className="absolute -bottom-6 -left-6 -z-10 size-48 rounded-full bg-primary/10 blur-3xl" />
            <div className="absolute -right-6 -top-6 -z-10 size-48 rounded-full bg-primary/20 blur-3xl" />
          </div>
        </div>
      </div>
    </section>
  );
};
