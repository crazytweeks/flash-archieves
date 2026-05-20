'use client';

import type React from 'react';
import { IconFeatures } from './IconFeatures';
import { iconFeaturesData } from './IconFeatures.data';

export const IconFeaturesPreview: React.FC = () => {
  return (
    <div className="flex flex-col gap-12">
      <IconFeatures {...iconFeaturesData.trust_indicators} />
      <IconFeatures {...iconFeaturesData.tech_stack} />
      <IconFeatures {...iconFeaturesData.ecommerce_status} />
    </div>
  );
};
