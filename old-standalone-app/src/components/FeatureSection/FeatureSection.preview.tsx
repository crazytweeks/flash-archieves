'use client';

import type React from 'react';
import { FeatureSection } from './FeatureSection';
import { featureSectionData } from './FeatureSection.data';

export const FeatureSectionPreview: React.FC = () => {
  return (
    <div className="flex flex-col gap-12">
      <FeatureSection {...featureSectionData.multisoft_main} />
      <FeatureSection {...featureSectionData.product_focus} />
      <FeatureSection {...featureSectionData.stacked_benefits} />
    </div>
  );
};
