'use client';

import type React from 'react';
import { PremiumHero } from './PremiumHero';
import { premiumHeroData } from './PremiumHero.data';

export const PremiumHeroPreview: React.FC = () => {
  return (
    <div className="flex flex-col gap-12">
      <PremiumHero {...premiumHeroData.multisoft_main} />
      <PremiumHero {...premiumHeroData.minimal_office} />
      <PremiumHero {...premiumHeroData.cyber_gradient} />
    </div>
  );
};
