'use client';

import type React from 'react';
import { CookieConsent } from './CookieConsent';
import { cookieConsentData } from './CookieConsent.data';

export const CookieConsentPreview: React.FC = () => {
  return (
    <div className="relative h-64 w-full">
      <CookieConsent {...cookieConsentData.multisoft_standard} />
    </div>
  );
};
