'use client';

import { Button, Surface } from '@heroui/react';
import type React from 'react';
import { useEffect, useState } from 'react';

export interface CookieConsentProps {
  title?: string;
  description?: string;
  acceptLabel?: string;
  declineLabel?: string;
}

export const CookieConsent: React.FC<CookieConsentProps> = ({
  title = 'Your Privacy, Our Priority',
  description = 'We use essential cookies to ensure our enterprise tools function at peak performance. Analytical cookies help us refine your experience.',
  acceptLabel = 'Accept All',
  declineLabel = 'Essential Only',
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      const timer = setTimeout(() => setIsVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAction = (type: 'all' | 'essential') => {
    localStorage.setItem('cookie-consent', type);
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[110] p-6 lg:left-6 lg:max-w-xl">
      <Surface
        className="flex flex-col gap-6 rounded-[2.5rem] bg-background p-10 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.6)] ring-1 ring-divider animate-slide-up"
        variant="default"
      >
        <div>
          <h3 className="mb-2 text-xl font-black uppercase tracking-tight">{title}</h3>
          <p className="text-sm font-medium leading-relaxed text-foreground/60">{description}</p>
        </div>
        <div className="flex gap-4">
          <Button
            variant="primary"
            className="px-8 font-black uppercase tracking-widest"
            onPress={() => setIsVisible(false)}
          >
            {acceptLabel}
          </Button>
          <Button
            variant="secondary"
            className="px-8 font-bold text-xs"
            onPress={() => handleAction('essential')}
          >
            {declineLabel}
          </Button>
        </div>
      </Surface>
    </div>
  );
};
