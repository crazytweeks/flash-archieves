'use client';

import type React from 'react';
import { Quote } from './Quote';
import { quoteData } from './Quote.data';

export const QuotePreview: React.FC = () => {
  return (
    <div className="flex flex-col gap-12">
      <Quote {...quoteData.multisoft_ceo} />
      <Quote {...quoteData.customer_success} />
      <Quote {...quoteData.industry_expert} />
    </div>
  );
};
