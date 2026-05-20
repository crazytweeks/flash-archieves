'use client';

import type React from 'react';
import { OfferTimerOverlay } from './OfferTimerOverlay';
import { offerTimerOverlayData } from './OfferTimerOverlay.data';

export const OfferTimerOverlayPreview: React.FC = () => {
  return (
    <div className="relative h-64 w-full">
      <OfferTimerOverlay {...offerTimerOverlayData.multisoft_launch} />
    </div>
  );
};
