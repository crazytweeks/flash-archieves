import { Button, Link } from '@heroui/react';
import Image from 'next/image';
import type React from 'react';
import { cn } from '@/utilities/ui';

export interface FeatureSectionProps {
  title: string;
  description?: string;
  features: { title: string; text: string }[];
  image?: string;
  columns?: 1 | 2 | 3;
  variant?: 'grid' | 'stacked' | 'image-left' | 'image-right';
  ctas?: {
    label: string;
    href: string;
    variant?: 'primary' | 'secondary' | 'solid' | 'bordered' | 'ghost';
  }[];
}

export const FeatureSection: React.FC<FeatureSectionProps> = ({
  title,
  description,
  features,
  image,
  columns,
  variant = 'grid',
  ctas = [],
}) => {
  if (variant === 'image-left' || variant === 'image-right') {
    return (
      <section className="mx-auto max-w-7xl px-6 py-24 animate-slide-up">
        <div
          className={cn('grid grid-cols-1 items-center gap-16 lg:grid-cols-2', {
            'lg:flex-row-reverse': variant === 'image-right',
          })}
        >
          {variant === 'image-left' && image && (
            <div className="overflow-hidden rounded-3xl shadow-2xl ring-1 ring-divider relative aspect-video shadow-accent/20">
              <Image src={image} alt={title} fill className="object-cover" />
            </div>
          )}
          <div>
            <h2 className="mb-6 text-4xl font-black tracking-tight md:text-5xl">{title}</h2>
            {description && <p className="mb-10 text-lg text-foreground/60">{description}</p>}
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
              {features.map((f, i) => (
                <div
                  // biome-ignore lint/suspicious/noArrayIndexKey: features are stable
                  key={i}
                  className="group p-8 rounded-3xl ring-1 ring-divider bg-surface/50 transition-all hover:shadow-2xl hover:bg-surface hover:-translate-y-1"
                >
                  <h3 className="mb-2 text-xl font-bold tracking-tight">{f.title}</h3>
                  <p className="text-foreground/60 leading-relaxed">{f.text}</p>
                </div>
              ))}
            </div>
          </div>
          {variant === 'image-right' && image && (
            <div className="overflow-hidden rounded-3xl shadow-2xl ring-1 ring-divider relative aspect-video shadow-accent/20">
              <Image src={image} alt={title} fill className="object-cover" />
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="animate-slide-up">
      <div className="mb-16 text-center">
        <h2 className="mb-6 text-4xl font-black tracking-tight md:text-5xl">{title}</h2>
        {description && (
          <p className="mx-auto max-w-3xl text-lg text-foreground/60">{description}</p>
        )}
      </div>
      <div
        className={`grid gap-12 ${
          columns === 1
            ? 'grid-cols-1'
            : columns === 2
              ? 'grid-cols-1 md:grid-cols-2'
              : columns === 3
                ? 'grid-cols-1 md:grid-cols-3'
                : variant === 'grid'
                  ? 'grid-cols-1 md:grid-cols-3'
                  : 'grid-cols-1 max-w-3xl mx-auto'
        }`}
      >
        {features.map((f, _i) => (
          <div
            key={f.title}
            className={cn(
              'group p-10 rounded-[2.5rem] ring-1 ring-divider bg-surface/50 transition-all hover:shadow-2xl hover:bg-surface hover:-translate-y-1',
              variant === 'stacked' ? 'text-center' : ''
            )}
          >
            <h3 className="mb-4 text-2xl font-black tracking-tighter uppercase">{f.title}</h3>
            <p className="text-lg text-foreground/60 leading-relaxed font-medium italic">
              "{f.text}"
            </p>
          </div>
        ))}
      </div>
      {ctas && ctas.length > 0 && (
        <div className="mt-20 flex flex-wrap justify-center gap-6 px-6">
          {ctas.map((cta, i) => (
            <Link key={`${cta.href}-${cta.label}`} href={cta.href} className="contents">
              <Button
                variant={(cta.variant as any) || (i === 0 ? 'primary' : 'secondary')}
                className="px-10 py-6 text-lg font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-xl"
              >
                {cta.label}
              </Button>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
};
