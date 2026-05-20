import { Avatar, Surface } from '@heroui/react';
import type React from 'react';

export interface QuoteProps {
  quote: string;
  author: string;
  designation?: string;
  avatar?: string;
}

export const Quote: React.FC<QuoteProps> = ({ quote, author, designation, avatar }) => {
  return (
    <section className="mx-auto max-w-5xl px-6 py-24">
      <Surface className="relative px-12 py-16 text-center ring-1 ring-divider" variant="tertiary">
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 rounded-full bg-accent p-4 text-4xl text-white shadow-2xl">
          "
        </div>
        <blockquote className="mb-10 text-3xl font-medium leading-relaxed tracking-tight text-foreground md:text-4xl">
          {quote}
        </blockquote>
        <div className="flex flex-col items-center gap-4">
          {avatar && (
            <Avatar className="size-16 rounded-2xl ring-2 ring-accent/20">
              <Avatar.Image src={avatar} alt={author} />
            </Avatar>
          )}
          <div>
            <cite className="not-italic text-xl font-black uppercase tracking-widest">
              {author}
            </cite>
            {designation && <p className="mt-1 text-sm font-bold text-accent">{designation}</p>}
          </div>
        </div>
      </Surface>
    </section>
  );
};
