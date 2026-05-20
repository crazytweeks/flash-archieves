import { Card, Link } from '@heroui/react';
import Image from 'next/image';
import type React from 'react';

export interface CardGridProps {
  columns?: number;
  cards: {
    title: string;
    description: string;
    image?: string;
    tag?: string;
    link?: string;
  }[];
}

export const CardGrid: React.FC<CardGridProps> = ({ columns = 3, cards }) => {
  const gridColsClass =
    {
      1: 'grid-cols-1 max-w-2xl mx-auto',
      2: 'grid-cols-1 md:grid-cols-2',
      3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
      4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
    }[columns as 1 | 2 | 3 | 4] || 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <div className={`grid gap-10 ${gridColsClass}`}>
        {cards.map((card, i) => (
          <Card
            // biome-ignore lint/suspicious/noArrayIndexKey: cards are static
            key={i}
            className="group overflow-hidden border-none bg-surface/30 backdrop-blur-md transition-all hover:-translate-y-3 hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)] ring-1 ring-white/10"
          >
            <div className="relative aspect-[4/5] overflow-hidden">
              {card.image ? (
                <Image
                  src={card.image}
                  alt={card.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              ) : (
                <div className="h-full w-full bg-surface-variant flex flex-col items-center justify-center text-foreground/10 italic p-12 text-center">
                  <div className="text-6xl mb-4 font-black opacity-10 uppercase tracking-tighter">
                    Premium
                  </div>
                  <div className="text-xs uppercase tracking-widest font-black opacity-30">
                    No Image Preview Available
                  </div>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
              {card.tag && (
                <div className="absolute left-6 top-6 rounded-md bg-white/10 backdrop-blur-md px-3 py-1 text-[10px] font-black uppercase tracking-widest text-white border border-white/20 shadow-xl">
                  {card.tag}
                </div>
              )}
              <div className="absolute bottom-6 left-6 right-6">
                <h3 className="text-3xl font-black tracking-tighter text-white uppercase group-hover:text-primary transition-colors">
                  {card.title}
                </h3>
              </div>
            </div>
            <div className="p-8">
              <p className="mb-8 text-foreground/60 leading-relaxed font-medium">
                {card.description}
              </p>
              {card.link && (
                <Link
                  href={card.link}
                  className="inline-flex items-center gap-2 font-black text-primary uppercase tracking-widest text-xs group/link"
                >
                  Explore Collection
                  <span className="transition-transform group-hover/link:translate-x-1">→</span>
                </Link>
              )}
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
};
