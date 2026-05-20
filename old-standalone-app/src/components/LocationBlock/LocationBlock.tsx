import type React from 'react';
import { GoogleMap } from '@/components/ui/GoogleMap';
import { cn } from '@/utilities/ui';

export interface LocationBlockProps {
  title: string;
  description?: string;
  address: string;
  mapImage?: string; // used as searchTerm or iframeUrl
  variant?: 'image-left' | 'image-right' | 'centered';
  iframeUrl?: string;
}

export const LocationBlock: React.FC<LocationBlockProps> = ({
  title,
  description,
  address,
  mapImage,
  variant = 'image-left',
  iframeUrl,
}) => {
  const isCentered = variant === 'centered';
  const isImageRight = variant === 'image-right';

  const MapContent = () => (
    <GoogleMap
      searchTerm={!iframeUrl ? mapImage : undefined}
      iframeUrl={iframeUrl}
      height="h-[450px]"
      roundedCorners="rounded-[3rem]"
      className="w-full"
    />
  );

  return (
    <section className="bg-surface/20 py-24 px-6 overflow-hidden">
      <div className="mx-auto max-w-7xl">
        <div
          className={cn(
            'grid grid-cols-1 items-center gap-16 lg:grid-cols-2',
            isImageRight ? 'lg:flex-row-reverse' : '',
            isCentered ? 'flex flex-col text-center' : ''
          )}
        >
          {variant === 'image-left' && (
            <div className="order-2 lg:order-1">
              <MapContent />
            </div>
          )}

          <div className={cn('order-1 lg:order-2', isCentered ? 'max-w-2xl mx-auto' : '')}>
            <h2 className="mb-6 text-4xl font-black tracking-tight md:text-5xl uppercase">
              {title}
            </h2>
            {description && (
              <p className="mb-8 text-xl font-medium text-foreground/60 leading-relaxed italic">
                {description}
              </p>
            )}
            <div className="p-8 rounded-3xl bg-surface border border-divider shadow-lg">
              <p className="text-lg font-bold leading-relaxed">{address}</p>
            </div>
          </div>

          {variant === 'image-right' && (
            <div className="order-2">
              <MapContent />
            </div>
          )}

          {isCentered && (
            <div className="w-full mt-12 order-2">
              <MapContent />
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
