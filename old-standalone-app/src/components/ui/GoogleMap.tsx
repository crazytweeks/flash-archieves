'use client';

import type React from 'react';
import { cn } from '@/utilities/ui';

export interface GoogleMapProps {
  title?: string;
  description?: string;
  searchTerm?: string;
  iframeUrl?: string;
  height?: string;
  roundedCorners?: string;
  borderColor?: string;
  className?: string;
  addOuterPadding?: boolean;
}

export const GoogleMap: React.FC<GoogleMapProps> = ({
  title,
  description,
  searchTerm,
  iframeUrl,
  height = 'h-[450px]',
  roundedCorners = 'rounded-[3rem]',
  borderColor = 'border-divider',
  className,
  addOuterPadding = false,
}) => {
  let mapSrc = '';

  if (iframeUrl) {
    // Extract src from iframe string if user provided the whole tag
    const match = iframeUrl.match(/src="([^"]+)"/);
    mapSrc = match ? match[1] : iframeUrl;
  } else if (searchTerm) {
    mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(searchTerm)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  }

  if (!mapSrc) return null;

  return (
    <section className={cn(addOuterPadding ? 'py-12' : '', className)}>
      <div className="mx-auto max-w-7xl">
        {(title || description) && (
          <div className="text-center mb-8">
            {title && (
              <h2 className="text-3xl font-black uppercase tracking-tight mb-4">{title}</h2>
            )}
            {description && (
              <p className="text-lg opacity-60 max-w-2xl mx-auto italic">{description}</p>
            )}
          </div>
        )}
        <div
          className={cn(
            'overflow-hidden shadow-2xl border bg-black/5',
            height,
            roundedCorners,
            borderColor
          )}
        >
          <iframe
            title={title || 'Google Map'}
            className="block w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={mapSrc}
            style={{ border: 0 }}
          />
        </div>
      </div>
    </section>
  );
};
