'use client';

import type React from 'react';
import { AIChatOverlay } from './AIChatOverlay';
import { aiChatOverlayData } from './AIChatOverlay.data';

export const AIChatOverlayPreview: React.FC = () => {
  return (
    <div className="relative h-96 w-full">
      <AIChatOverlay {...aiChatOverlayData.multisoft_default} />
    </div>
  );
};
