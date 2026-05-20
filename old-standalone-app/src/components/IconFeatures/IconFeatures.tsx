import type { LucideIcon } from 'lucide-react';
import Image from 'next/image';
import type React from 'react';
import { cn } from '@/utilities/ui';

export interface IconFeaturesProps {
  items: {
    label: string;
    icon?: LucideIcon;
    image?: string;
    description?: string;
  }[];
  variant?: 'circle' | 'square' | 'minimal' | 'card';
  columns?: number;
}

export const IconFeatures: React.FC<IconFeaturesProps> = ({
  items,
  variant = 'circle',
  columns,
}) => {
  const isMinimal = variant === 'minimal';
  const isCard = variant === 'card';
  const isCircle = variant === 'circle';

  const gridColsClass =
    {
      1: 'grid-cols-1',
      2: 'grid-cols-2',
      3: 'grid-cols-2 md:grid-cols-3',
      4: 'grid-cols-2 md:grid-cols-4',
      6: 'grid-cols-3 md:grid-cols-6',
    }[columns as 1 | 2 | 3 | 4 | 6] || 'flex flex-wrap justify-center';

  return (
    <div
      className={cn(
        'gap-8 py-12',
        columns ? `grid ${gridColsClass}` : 'flex flex-wrap justify-center'
      )}
    >
      {items.map((item, i) => {
        const Icon = item.icon;
        return (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: icons are stable
            key={i}
            className={cn(
              'flex flex-col items-center gap-4 transition-all duration-500',
              isCard
                ? 'p-8 rounded-[2.5rem] bg-surface/30 border border-divider hover:bg-surface hover:-translate-y-2 hover:shadow-2xl'
                : 'hover:scale-110'
            )}
          >
            <div
              className={cn(
                'flex items-center justify-center overflow-hidden bg-foreground/5 text-primary shadow-sm ring-1 ring-divider transition-all duration-500',
                isCircle ? 'rounded-full size-24' : 'rounded-3xl size-20',
                isMinimal ? 'bg-transparent ring-0 shadow-none size-16' : '',
                isCard ? 'size-24 mb-2' : ''
              )}
            >
              {Icon ? (
                <Icon
                  size={isCircle ? 40 : 32}
                  strokeWidth={1.5}
                  className="transition-transform group-hover:rotate-12"
                />
              ) : item.image ? (
                <div className="relative size-full">
                  <Image src={item.image} alt={item.label} fill className="object-cover" />
                </div>
              ) : null}
            </div>
            <div className="text-center">
              <span
                className={cn(
                  'font-black uppercase tracking-widest text-foreground',
                  isMinimal ? 'text-[10px] opacity-40' : 'text-sm'
                )}
              >
                {item.label}
              </span>
              {item.description && isCard && (
                <p className="mt-4 text-sm text-foreground/60 leading-relaxed max-w-[200px]">
                  {item.description}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
