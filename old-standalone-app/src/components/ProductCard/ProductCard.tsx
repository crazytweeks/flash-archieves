'use client';

import { Button, Card, Link } from '@heroui/react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import type React from 'react';

export interface ProductCardProps {
  productId: string;
  name: string;
  price: string;
  image?: string;
  stockStatus: 'in-stock' | 'out-of-stock' | 'pre-order';
  onAddToCart?: (id: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  productId,
  name,
  price,
  image,
  stockStatus,
}) => {
  const pathname = usePathname();
  const isMultisoft = pathname?.startsWith('/static/multisofts');
  const detailHref = isMultisoft
    ? `/static/multisofts/shop/${productId}`
    : `/products/${productId}`;

  return (
    <Card className="group h-full flex flex-col border border-divider bg-surface transition-all hover:shadow-xl">
      <div className="relative aspect-square overflow-hidden bg-surface-variant flex items-center justify-center">
        {image ? (
          <Image
            src={image}
            alt={name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-foreground/20 italic font-bold">
            <span className="text-4xl text-primary/10">💻</span>
            <span>Image Pending</span>
          </div>
        )}
        <div className="absolute right-4 top-4 z-10">
          <Link
            href={detailHref}
            className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 text-xs font-black uppercase tracking-widest text-white shadow-lg transition-transform active:scale-95 group-hover:scale-105"
          >
            Explore
          </Link>
        </div>
      </div>

      <div className="flex flex-col flex-grow p-6">
        <h3 className="mb-2 text-xl font-bold tracking-tight text-foreground line-clamp-2 min-h-[3.5rem] leading-tight">
          {name}
        </h3>
        <p className="mb-6 text-2xl font-black text-accent">{price}</p>

        <div className="mt-auto flex items-center gap-3">
          <Link href="/static/multisofts/contact" className="flex-grow">
            <Button
              className="w-full font-black uppercase tracking-widest py-6 text-sm"
              variant={stockStatus === 'out-of-stock' ? 'secondary' : 'primary'}
              isDisabled={stockStatus === 'out-of-stock'}
            >
              {stockStatus === 'out-of-stock'
                ? 'Sold Out'
                : stockStatus === 'pre-order'
                  ? 'Pre-Book'
                  : 'Enquire'}
            </Button>
          </Link>
          <Link
            href={detailHref}
            className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-foreground/5 transition-colors hover:bg-foreground/10 text-xl"
            aria-label="View Details"
          >
            📋
          </Link>
        </div>
      </div>
    </Card>
  );
};
