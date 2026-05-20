'use client';

import type React from 'react';
import { ProductCard } from './ProductCard';
import { productCardData } from './ProductCard.data';

export const ProductCardPreview: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-8">
      <ProductCard {...productCardData.enterprise_license} />
      <ProductCard {...productCardData.consulting_package} />
      <ProductCard {...productCardData.security_hardware} />
    </div>
  );
};
