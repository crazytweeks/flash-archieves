import Image from 'next/image';
import type React from 'react';
import { cn } from '@/utilities/ui';

export interface TeamMember {
  name: string;
  role: string;
  image: string;
  description?: string;
}

export interface TeamGridProps {
  title?: string;
  description?: string;
  members: TeamMember[];
  variant?: 'circle' | 'square' | 'card';
}

export const TeamGrid: React.FC<TeamGridProps> = ({
  title,
  description,
  members,
  variant = 'circle',
}) => {
  const isCard = variant === 'card';
  const isCircle = variant === 'circle';

  return (
    <section className="py-24 px-6 bg-background">
      <div className="mx-auto max-w-7xl text-center">
        {title && (
          <h2 className="mb-6 text-4xl font-black tracking-tight md:text-6xl uppercase">{title}</h2>
        )}
        {description && (
          <p className="mx-auto mb-16 max-w-2xl text-lg text-foreground/60 leading-relaxed italic">
            {description}
          </p>
        )}

        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 md:grid-cols-4 lg:gap-16">
          {members.map((member) => (
            <div
              key={member.name}
              className={cn(
                'group flex flex-col items-center transition-all duration-500',
                isCard
                  ? 'p-8 rounded-[3rem] bg-surface/30 border border-divider hover:bg-surface hover:-translate-y-2 hover:shadow-2xl'
                  : 'hover:-translate-y-2'
              )}
            >
              <div
                className={cn(
                  'relative mb-6 overflow-hidden shadow-2xl ring-1 ring-divider transition-all duration-500 group-hover:ring-accent group-hover:ring-offset-4 group-hover:ring-offset-background',
                  isCircle ? 'rounded-full size-48' : 'rounded-[3rem] size-48',
                  isCard ? 'size-40 ring-offset-0' : ''
                )}
              >
                <Image
                  src={member.image}
                  alt={member.name}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-accent opacity-60">
                  {member.role}
                </span>
                <h3 className="text-2xl font-black tracking-tighter uppercase text-foreground">
                  {member.name}
                </h3>
                {member.description && isCard && (
                  <p className="mt-4 text-sm text-foreground/60 leading-relaxed italic">
                    "{member.description}"
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
