'use client';

import type React from 'react';
import { SEOHead } from './SEOHead';
import { seoHeadData } from './SEOHead.data';

export const SEOHeadPreview: React.FC = () => {
  return (
    <div className="flex flex-col gap-12">
      <SEOHead {...seoHeadData.multisoft_home} />
    </div>
  );
};
