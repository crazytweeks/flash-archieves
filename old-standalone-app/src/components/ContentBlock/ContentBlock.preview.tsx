'use client';

import type React from 'react';
import { ContentBlock } from './ContentBlock';
import { contentBlockData } from './ContentBlock.data';

export const ContentBlockPreview: React.FC = () => {
  return (
    <div className="flex flex-col gap-12">
      <ContentBlock {...contentBlockData.multisoft_about} />
      <ContentBlock {...contentBlockData.split_terms} />
      <ContentBlock {...contentBlockData.three_column_features} />
    </div>
  );
};
