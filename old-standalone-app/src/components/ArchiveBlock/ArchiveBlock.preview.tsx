'use client';

import type React from 'react';
import { ArchiveBlock } from './ArchiveBlock';
import { archiveBlockData } from './ArchiveBlock.data';

export const ArchiveBlockPreview: React.FC = () => {
  return (
    <div className="flex flex-col gap-12">
      <ArchiveBlock {...archiveBlockData.multisoft_catalog} />
    </div>
  );
};
