'use client';

import { Button, Link, Surface } from '@heroui/react';
import Image from 'next/image';
import type React from 'react';
import { cn } from '@/utilities/ui';

export interface PremiumHeroProps {
  title: string;
  subtitle?: string;
  description?: string;
  media?: { url: string };
  align?: 'left' | 'center';
  variant?: 'default' | 'minimal' | 'split' | 'glass';
  ctas?: {
    label: string;
    href: string;
    variant?: 'primary' | 'secondary' | 'solid' | 'bordered';
  }[];
  padding?: 'normal' | 'relaxed' | 'tight';
}

export const PremiumHero: React.FC<PremiumHeroProps> = ({
  title,
  subtitle,
  description,
  media,
  align = 'center',
  variant = 'default',
  ctas = [],
  padding = 'normal',
}) => {
  const isMinimal = variant === 'minimal';
  const isSplit = variant === 'split';
  const isGlass = variant === 'glass';

  const paddingClasses = {
    tight: 'py-12 md:py-16',
    normal: 'py-24 md:py-32',
    relaxed: 'py-32 md:py-48',
  }[padding];

  return (
    <section
      className={cn(
        'relative overflow-hidden',
        isGlass ? 'bg-surface/10 backdrop-blur-md border-b border-divider' : 'bg-background',
        paddingClasses
      )}
    >
      {media?.url && !isMinimal && (
        <div
          className={cn(
            'absolute inset-0 z-0 opacity-20 transition-opacity duration-1000',
            isGlass ? 'opacity-10' : 'opacity-20'
          )}
        >
          <Image
            src={media.url}
            alt="Hero Background"
            fill
            priority
            className={cn('object-cover', isGlass ? 'blur-2xl' : 'blur-3xl')}
          />
        </div>
      )}

      <div
        className={cn(
          'relative z-10 mx-auto max-w-7xl px-6',
          isSplit ? 'grid grid-cols-1 md:grid-cols-2 items-center gap-12' : '',
          !isSplit && align === 'center' ? 'text-center' : 'text-left'
        )}
      >
        <div>
          <Surface
            variant="tertiary"
            className="mb-6 inline-block rounded-full px-4 py-1.5 text-xs font-black uppercase tracking-widest text-accent"
          >
            Multisoft Solutions
          </Surface>
          <h1
            className={cn(
              'mb-8 font-black leading-tight tracking-tighter transition-all duration-700',
              isMinimal ? 'text-4xl md:text-6xl' : 'text-5xl md:text-8xl'
            )}
          >
            {title}
          </h1>
          {subtitle && (
            <p
              className={cn(
                'mb-10 font-bold text-foreground/60 md:text-3xl',
                isMinimal ? 'text-lg md:text-xl' : 'text-xl md:text-3xl'
              )}
            >
              {subtitle}
            </p>
          )}
          {description && (
            <div
              className={cn(
                'mb-12 text-lg opacity-70 prose prose-lg dark:prose-invert max-w-none',
                !isSplit && align === 'center' ? 'mx-auto max-w-3xl' : ''
              )}
            >
              {description}
            </div>
          )}

          <div
            className={cn(
              'flex flex-wrap gap-6',
              !isSplit && align === 'center' ? 'justify-center' : 'justify-start'
            )}
          >
            {ctas.map((cta, i) => (
              <Link key={`${cta.href}-${cta.label}`} href={cta.href} className="contents">
                <Button
                  variant={(cta.variant as any) || (i === 0 ? 'primary' : 'secondary')}
                  className={cn(
                    'font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95',
                    isMinimal ? 'px-8 py-6 text-sm' : 'px-12 py-8 text-xl shadow-2xl'
                  )}
                >
                  {cta.label}
                </Button>
              </Link>
            ))}
          </div>
        </div>

        {isSplit && media?.url && (
          <div className="relative aspect-square md:aspect-video rounded-[3rem] overflow-hidden shadow-2xl ring-1 ring-divider animate-fade-in">
            <Image src={media.url} alt={title} fill className="object-cover" />
          </div>
        )}
      </div>
    </section>
  );
};
