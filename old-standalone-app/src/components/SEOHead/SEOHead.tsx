import type React from 'react';

export interface SEOHeadProps {
  title: string;
  description: string;
  keywords?: string[];
}

export const SEOHead: React.FC<SEOHeadProps> = ({ title, description, keywords = [] }) => {
  // Note: This is a placeholder component. In a real Next.js app,
  // you would use the Metadata API in layout.tsx or page.tsx.
  // We're returning null here to avoid rendering visual debug info on the live site.
  return null;
};
