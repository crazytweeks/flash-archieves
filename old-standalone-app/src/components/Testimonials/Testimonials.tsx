'use client';

import { Avatar, Button, Card } from '@heroui/react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import React from 'react';
import type { Testimonial } from '@/utilities/getTestimonials';
import { cn } from '@/utilities/ui';

export interface TestimonialsProps {
  title?: string;
  subtitle?: string;
  testimonials: Testimonial[];
  design?: 'grid' | 'marquee' | 'carousel' | 'stack' | 'staggered';
  gridColumns?: '1' | '2' | '3' | '4';
  marqueeSpeedSeconds?: number;
  disablePadding?: boolean;
  autoplay?: boolean;
  maxContentLength?: number;
  className?: string;
}

export type { Testimonial };

const RatingStars = ({ rating }: { rating: number }) => {
  return (
    <div className="flex gap-0.5 text-warning">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={`star-${i}-${rating}`}
          size={14}
          fill={i < Math.floor(rating) ? 'currentColor' : 'none'}
          className={cn(i >= Math.floor(rating) && 'text-muted-foreground/30')}
        />
      ))}
    </div>
  );
};

const TestimonialCard = ({
  testimonial,
  maxContentLength,
  className,
}: {
  testimonial: Testimonial;
  maxContentLength?: number;
  className?: string;
}) => {
  const content =
    maxContentLength && testimonial.content.length > maxContentLength
      ? `${testimonial.content.substring(0, maxContentLength)}...`
      : testimonial.content;

  return (
    <Card className={cn('h-full border-none bg-surface/40 backdrop-blur-md', className)}>
      <Card.Content className="p-6">
        <div className="mb-4 flex items-center gap-4">
          <Avatar className="h-12 w-12 grayscale hover:grayscale-0 transition-all duration-300">
            {testimonial.avatarUrl && (
              <Avatar.Image src={testimonial.avatarUrl} alt={testimonial.name} />
            )}
            <Avatar.Fallback>{testimonial.name.charAt(0).toUpperCase()}</Avatar.Fallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-sm font-black uppercase tracking-widest">{testimonial.name}</span>
            <span className="text-xs font-bold text-foreground/50">
              {testimonial.role}
              {testimonial.company ? `, ${testimonial.company}` : ''}
            </span>
            <RatingStars rating={testimonial.rating} />
          </div>
        </div>
        <div className="relative">
          <Quote className="absolute -left-2 -top-2 h-8 w-8 opacity-5" />
          <p className="relative z-10 text-sm font-medium leading-relaxed italic text-foreground/80">
            "{content}"
          </p>
        </div>
      </Card.Content>
    </Card>
  );
};

export const Testimonials: React.FC<TestimonialsProps> = ({
  title,
  subtitle,
  testimonials = [],
  design = 'grid',
  gridColumns = '3',
  marqueeSpeedSeconds = 15,
  disablePadding = false,
  autoplay = true,
  maxContentLength,
  className,
}) => {
  const [carouselIndex, setCarouselIndex] = React.useState(0);
  const [stackIndex, setStackIndex] = React.useState(0);

  React.useEffect(() => {
    if (!autoplay || testimonials.length === 0) return;

    const interval = setInterval(() => {
      if (design === 'carousel') {
        setCarouselIndex((i) => (i + 1) % testimonials.length);
      } else if (design === 'stack') {
        setStackIndex((i) => (i + 1) % testimonials.length);
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [autoplay, testimonials.length, design]);

  if (testimonials.length === 0) return null;

  const gridColsClass = {
    '1': 'grid-cols-1',
    '2': 'grid-cols-1 md:grid-cols-2',
    '3': 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    '4': 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  }[gridColumns];

  return (
    <section
      className={cn(
        'bg-background overflow-hidden',
        !disablePadding && 'py-24 md:py-32 px-6',
        className
      )}
    >
      <div className="mx-auto max-w-7xl">
        {(title || subtitle) && (
          <div className="mb-16 text-center">
            {title && (
              <h2 className="mb-4 text-4xl font-black uppercase tracking-tighter md:text-6xl text-primary">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mx-auto max-w-2xl text-lg font-bold text-foreground/60 italic">
                {subtitle}
              </p>
            )}
          </div>
        )}

        {design === 'grid' && (
          <div className={cn('grid gap-6', gridColsClass)}>
            {testimonials.map((t) => (
              <TestimonialCard key={t.id} testimonial={t} maxContentLength={maxContentLength} />
            ))}
          </div>
        )}

        {design === 'staggered' && (
          <motion.div
            className="columns-1 gap-6 sm:columns-2 lg:columns-3 xl:columns-4"
            initial="hidden"
            animate="visible"
            variants={{
              visible: {
                transition: {
                  staggerChildren: 0.1,
                },
              },
            }}
          >
            {testimonials.map((t) => (
              <motion.div
                key={t.id}
                className="mb-6 break-inside-avoid"
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0 },
                }}
              >
                <TestimonialCard testimonial={t} maxContentLength={maxContentLength} />
              </motion.div>
            ))}
          </motion.div>
        )}

        {design === 'stack' && (
          <div className="relative flex min-h-[450px] items-center justify-center px-4">
            {Array.from({ length: Math.min(testimonials.length, 5) }).map((_, idx) => {
              const testimonialIndex = (stackIndex + idx) % testimonials.length;
              const t = testimonials[testimonialIndex];
              const isTop = idx === 0;

              return (
                <motion.div
                  key={t.id}
                  className="absolute w-full max-w-lg cursor-pointer"
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  animate={{
                    scale: 1 - idx * 0.05,
                    y: idx * 15,
                    zIndex: testimonials.length - idx,
                    opacity: 1 - idx * 0.2,
                  }}
                  whileHover={isTop ? { y: -8, scale: 1.02 } : {}}
                  onClick={() => setStackIndex((prev) => (prev + 1) % testimonials.length)}
                >
                  <TestimonialCard
                    testimonial={t}
                    maxContentLength={maxContentLength}
                    className={cn(
                      'transition-shadow duration-300',
                      isTop
                        ? 'shadow-2xl border-primary/20 bg-surface/60'
                        : 'shadow-md pointer-events-none'
                    )}
                  />
                </motion.div>
              );
            })}
          </div>
        )}

        {design === 'marquee' && (
          <div className="relative">
            <div className="group flex overflow-hidden [--gap:1.5rem] [gap:var(--gap)] py-4">
              <div
                className="flex shrink-0 animate-marquee flex-row items-stretch justify-around [gap:var(--gap)] group-hover:[animation-play-state:paused]"
                style={{ '--duration': `${marqueeSpeedSeconds}s` } as React.CSSProperties}
              >
                {[...testimonials, ...testimonials, ...testimonials].map((t, i) => (
                  <div key={`${t.id}-${i}`} className="w-[350px] shrink-0">
                    <TestimonialCard testimonial={t} maxContentLength={maxContentLength} />
                  </div>
                ))}
              </div>
            </div>
            <div className="pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-background" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-1/4 bg-gradient-to-l from-background" />
          </div>
        )}

        {design === 'carousel' && (
          <div className="relative">
            <div className="overflow-hidden px-4">
              <motion.div
                className="flex gap-6"
                initial={false}
                animate={{ x: `calc(-${carouselIndex * 100}% - ${carouselIndex * 1.5}rem)` }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              >
                {testimonials.map((t) => (
                  <div key={t.id} className="w-full shrink-0">
                    <div className="mx-auto max-w-2xl">
                      <TestimonialCard testimonial={t} maxContentLength={maxContentLength} />
                    </div>
                  </div>
                ))}
              </motion.div>
            </div>
            <div className="mt-8 flex justify-center gap-4">
              <Button
                isIconOnly
                variant="ghost"
                className="rounded-full shadow-lg border-divider"
                onPress={() => setCarouselIndex((i) => (i > 0 ? i - 1 : testimonials.length - 1))}
              >
                <ChevronLeft />
              </Button>
              <div className="flex items-center gap-2">
                {testimonials.map((_, i) => (
                  <div
                    // biome-ignore lint/suspicious/noArrayIndexKey: indicators are transient
                    key={i}
                    className={cn(
                      'h-2 w-2 rounded-full transition-all duration-300',
                      carouselIndex === i ? 'w-8 bg-primary' : 'bg-foreground/20'
                    )}
                  />
                ))}
              </div>
              <Button
                isIconOnly
                variant="ghost"
                className="rounded-full shadow-lg border-divider"
                onPress={() => setCarouselIndex((i) => (i < testimonials.length - 1 ? i + 1 : 0))}
              >
                <ChevronRight />
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
