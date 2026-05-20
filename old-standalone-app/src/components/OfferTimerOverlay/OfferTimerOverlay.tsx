'use client';

import { Button, Surface } from '@heroui/react';
import type React from 'react';
import { useEffect, useState } from 'react';

export interface OfferTimerOverlayProps {
  title?: string;
  targetDate: string;
  offerText?: string;
}

export const OfferTimerOverlay: React.FC<OfferTimerOverlayProps> = ({
  title = 'Limited Procurement Window',
  targetDate,
  offerText = 'Authorize your enterprise cluster today and receive 20% off your first 12 months of Priority Support.',
}) => {
  const [timeLeft, setTimeLeft] = useState<{ h: number; m: number; s: number } | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      const target = new Date(targetDate).getTime();
      const diff = target - now;

      if (diff <= 0) {
        clearInterval(timer);
        setTimeLeft(null);
      } else {
        setTimeLeft({
          h: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          m: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
          s: Math.floor((diff % (1000 * 60)) / 1000),
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  if (!timeLeft) return null;

  return (
    <div className="fixed top-8 left-1/2 z-[110] w-full -translate-x-1/2 px-6 lg:max-w-3xl">
      <Surface
        className="flex flex-col items-center gap-8 rounded-[3rem] bg-accent p-10 text-white shadow-[0_32px_64px_-12px_rgba(0,0,0,0.5)] ring-1 ring-white/20 animate-slide-down md:flex-row md:p-12"
        variant="default"
      >
        <div className="flex-grow text-center md:text-left">
          <h3 className="mb-2 text-2xl font-black uppercase tracking-tighter">{title}</h3>
          <p className="text-sm font-bold opacity-80">{offerText}</p>
        </div>

        <div className="flex shrink-0 gap-4">
          {[
            { label: 'Hrs', val: timeLeft.h },
            { label: 'Min', val: timeLeft.m },
            { label: 'Sec', val: timeLeft.s },
          ].map((unit, i) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: units are constant
              key={i}
              className="flex flex-col items-center gap-1"
            >
              <div className="flex size-14 items-center justify-center rounded-2xl bg-white/10 text-xl font-black tabular-nums ring-1 ring-white/20">
                {String(unit.val).padStart(2, '0')}
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest opacity-40">
                {unit.label}
              </span>
            </div>
          ))}
        </div>

        <Button
          variant="secondary"
          className="bg-white text-accent hover:bg-white/90 px-8 py-5 font-black uppercase tracking-widest h-14 shrink-0"
        >
          Claim Now
        </Button>
      </Surface>
    </div>
  );
};
