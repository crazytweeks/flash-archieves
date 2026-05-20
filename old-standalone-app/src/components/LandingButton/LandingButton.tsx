import { Button } from '@heroui/react';
import type React from 'react';

export const LandingButton: React.FC = () => {
  return (
    <Button
      variant="primary"
      className="rounded-full px-8 py-4 font-black uppercase tracking-widest shadow-2xl transition-all hover:scale-105 active:scale-95"
    >
      Initialize Deployment
    </Button>
  );
};
