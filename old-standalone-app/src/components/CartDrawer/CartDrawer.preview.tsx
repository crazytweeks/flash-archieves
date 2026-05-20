'use client';

import { Button } from '@heroui/react';
import type React from 'react';
import { useState } from 'react';
import { CartDrawer } from './CartDrawer';
import { cartDrawerData } from './CartDrawer.data';

export const CartDrawerPreview: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="p-12 flex flex-col items-center gap-8">
      <Button variant="primary" onPress={() => setIsOpen(true)}>
        Open Cart
      </Button>
      <CartDrawer
        {...cartDrawerData.multisoft_fleet}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </div>
  );
};
