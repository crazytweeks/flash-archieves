'use client';

import type React from 'react';
import { CheckoutFlow } from './CheckoutFlow';
import { checkoutFlowData } from './CheckoutFlow.data';

export const CheckoutFlowPreview: React.FC = () => {
  return (
    <div className="flex flex-col gap-12">
      <CheckoutFlow {...checkoutFlowData.multisoft_standard} />
    </div>
  );
};
