'use client';

import type React from 'react';
import { Marquee } from './Marquee';
import { marqueeData } from './Marquee.data';

export const MarqueePreview: React.FC = () => {
  return (
    <div className="flex flex-col gap-12">
      <Marquee {...marqueeData.multisoft_clients} />
      <Marquee {...marqueeData.partners} />
    </div>
  );
};
