import Link from 'next/link';
import type React from 'react';
import type { Page, Post } from '@/payload-types';
import { cn } from '@/utilities/ui';

type CMSLinkType = {
  appearance?:
    | 'inline'
    | 'default'
    | 'destructive'
    | 'ghost'
    | 'link'
    | 'outline'
    | 'secondary'
    | null;
  children?: React.ReactNode;
  className?: string;
  label?: string | null;
  newTab?: boolean | null;
  reference?: {
    relationTo: 'pages' | 'posts';
    value: Page | Post | string | number;
  } | null;
  size?: 'default' | 'clear' | 'icon' | 'lg' | 'sm' | null;
  type?: 'custom' | 'reference' | null;
  url?: string | null;
};

export const CMSLink: React.FC<CMSLinkType> = (props) => {
  const { type, appearance = 'inline', children, className, label, newTab, reference, url } = props;

  const href =
    type === 'reference' && typeof reference?.value === 'object' && reference.value.slug
      ? `${reference?.relationTo !== 'pages' ? `/${reference?.relationTo}` : ''}/${
          reference.value.slug
        }`
      : url;

  if (!href) return null;

  const newTabProps = newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {};

  return (
    <Link
      className={cn(
        'hover:scale-105 hover:text-primary transition-all duration-300 ease-in-out',
        className
      )}
      href={href || url || ''}
      {...newTabProps}
    >
      {label && label}
      {children && children}
    </Link>
  );
};
