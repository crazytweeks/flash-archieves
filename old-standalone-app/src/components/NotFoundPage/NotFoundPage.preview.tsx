'use client';

import type React from 'react';
import { NotFoundPage } from './NotFoundPage';
import { notFoundPageData } from './NotFoundPage.data';

export const NotFoundPagePreview: React.FC = () => {
  return (
    <div className="flex flex-col gap-12">
      <NotFoundPage {...notFoundPageData.multisoft_standard} />
    </div>
  );
};
