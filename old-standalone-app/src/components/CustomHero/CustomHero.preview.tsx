'use client';

import type React from 'react';
import { CustomHero } from './CustomHero';
import { customHeroData } from './CustomHero.data';

export const CustomHeroPreview: React.FC = () => {
  return (
    <div className="flex flex-col gap-12">
      <CustomHero {...customHeroData.split_about} />
      <CustomHero {...customHeroData.minimal_careers} />
      <CustomHero {...customHeroData.gradient_intro} />
    </div>
  );
};
