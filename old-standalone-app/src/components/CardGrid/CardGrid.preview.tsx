'use client';

import type React from 'react';
import { CardGrid } from './CardGrid';
import { cardGridData } from './CardGrid.data';

export const CardGridPreview: React.FC = () => {
  return (
    <div className="flex flex-col gap-12">
      <CardGrid {...cardGridData.multisoft_main} />
      <CardGrid {...cardGridData.portfolio} />
    </div>
  );
};
