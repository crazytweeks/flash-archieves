'use client';

import Image from 'next/image';
import { cn } from '@/utilities/ui';
import { useTheme } from '../ThemeProvider/ThemeProvider';

export interface MarqueeProps {
  title?: string;
  items: { image: string; alt: string }[];
  speed?: number;
  invertBasedOnTheme?: boolean;
}

export const Marquee: React.FC<MarqueeProps> = ({
  title,
  items,
  speed = 40,
  invertBasedOnTheme = false,
}) => {
  const { theme } = useTheme();

  // Logic: Invert if invertBasedOnTheme is true AND we are in dark mode.
  // This assumes the logos are black by default (designed for light background).
  const invert = invertBasedOnTheme && theme === 'dark';

  const invertImageClasses = invert ? 'dark:invert brightness-0 dark:brightness-200' : '';

  return (
    <section className="overflow-hidden py-12">
      {title && (
        <h3 className="mb-10 text-center text-xs font-black uppercase tracking-[0.3em] text-foreground/30">
          {title}
        </h3>
      )}
      <div className="flex w-full overflow-hidden">
        <div
          className={cn(
            'flex min-w-full shrink-0 items-center justify-around gap-12 animate-marquee',
            {
              'animate-marquee-reverse': invert,
            }
          )}
          style={{ animationDuration: `${speed}s` }}
        >
          {[...items, ...items].map((item, i) => (
            <Image
              // biome-ignore lint/suspicious/noArrayIndexKey: marquee items are cyclic
              key={i}
              src={item.image}
              alt={item.alt}
              width={60}
              height={60}
              className={cn(
                'grayscale opacity-60 transition-all hover:grayscale-0 hover:opacity-100',
                invertImageClasses
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
