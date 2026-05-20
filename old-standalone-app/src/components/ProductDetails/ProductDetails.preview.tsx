'use client';

import type React from 'react';
import { ProductDetails } from './ProductDetails';
import { productDetailsData } from './ProductDetails.data';

export const ProductDetailsPreview: React.FC = () => {
  return (
    <div className="flex flex-col gap-12">
      <ProductDetails {...productDetailsData.ai_cluster} />
      <ProductDetails {...productDetailsData.quantum_gateway} />
    </div>
  );
};
