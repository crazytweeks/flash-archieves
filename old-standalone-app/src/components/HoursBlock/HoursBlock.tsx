import type React from 'react';
import { cn } from '@/utilities/ui';

export interface HoursBlockProps {
  title: string;
  hours: { days: string; range: string; closed?: boolean }[];
}

export const HoursBlock: React.FC<HoursBlockProps> = ({ title, hours }) => {
  return (
    <div className="p-10 rounded-[3.5rem] bg-surface/30 border border-divider shadow-xl backdrop-blur-sm h-full flex flex-col justify-center">
      <h3 className="text-3xl font-black mb-8 uppercase tracking-tight">{title}</h3>
      <ul className="space-y-6">
        {hours.map((item) => (
          <li
            key={item.days}
            className="flex justify-between items-center pb-4 border-b border-divider last:border-0 last:pb-0"
          >
            <span className="font-bold text-lg opacity-60">{item.days}</span>
            <span
              className={cn(
                'font-black text-lg uppercase tracking-wider',
                item.closed ? 'text-danger' : 'text-primary'
              )}
            >
              {item.closed ? 'Closed' : item.range}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};
