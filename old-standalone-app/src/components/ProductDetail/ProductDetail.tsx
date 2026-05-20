import { Button, Link } from '@heroui/react';
import Image from 'next/image';
import type React from 'react';
import { useMemo } from 'react';
import { ProductCard } from '@/components/ProductCard';
import { type Product, products } from '@/data/products.data';

interface ProductDetailProps {
  product: Product;
}

export const ProductDetail: React.FC<ProductDetailProps> = ({ product }) => {
  const relatedProducts = useMemo(() => {
    return products
      .filter((p) => p.id !== product.id && p.category === product.category)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
  }, [product.id, product.category]);

  return (
    <div className="flex flex-col gap-24 py-24">
      <section className="mx-auto max-w-7xl px-6 animate-slide-up">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-2">
          <div className="relative overflow-hidden rounded-[3rem] border border-divider bg-surface shadow-2xl aspect-square">
            <Image
              src={product.image}
              alt={product.name}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>

          <div className="flex flex-col justify-center">
            <div className="mb-8">
              <span className="mb-4 inline-block rounded-full bg-accent/20 px-6 py-2 text-sm font-black uppercase tracking-widest text-accent">
                {product.brand} • {product.category}
              </span>
              <h1 className="mb-4 text-4xl font-black tracking-tight md:text-6xl">
                {product.name}
              </h1>
              <p className="text-4xl font-black text-primary">{product.price}</p>
            </div>

            <div className="mb-12 space-y-6">
              <div className="rounded-3xl border border-divider bg-surface/50 p-8 shadow-xl">
                <h3 className="mb-6 text-xl font-bold uppercase tracking-tight text-foreground/60">
                  Technical Specifications
                </h3>
                <ul className="grid grid-cols-2 gap-x-8 gap-y-6">
                  {product.specs.processor && (
                    <li className="flex flex-col">
                      <span className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">
                        Processor
                      </span>
                      <span className="font-bold leading-tight">
                        {product.specs.processor}{' '}
                        {product.specs.generation && `(${product.specs.generation} Gen)`}
                      </span>
                    </li>
                  )}
                  <li className="flex flex-col">
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">
                      RAM
                    </span>
                    <span className="font-bold leading-tight">{product.specs.ram}</span>
                  </li>
                  <li className="flex flex-col">
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">
                      Storage
                    </span>
                    <span className="font-bold leading-tight">{product.specs.storage}</span>
                  </li>
                  <li className="flex flex-col">
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">
                      Display
                    </span>
                    <span className="font-bold leading-tight">{product.specs.screen}</span>
                  </li>
                  {product.specs.graphics && (
                    <li className="flex flex-col">
                      <span className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">
                        Graphics
                      </span>
                      <span className="font-bold leading-tight">{product.specs.graphics}</span>
                    </li>
                  )}
                </ul>
              </div>

              {product.specs.features && (
                <div className="flex flex-wrap gap-2">
                  {product.specs.features.map((f) => (
                    <span
                      key={f}
                      className="rounded-xl border border-divider bg-surface px-4 py-2 text-sm font-bold opacity-70"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap gap-4">
                <Link href="/static/multisofts/contact" className="contents">
                  <Button
                    variant="primary"
                    className="flex-grow py-8 text-xl font-black uppercase tracking-widest shadow-2xl"
                  >
                    {product.stockStatus === 'pre-book' ? 'Pre-Book Now' : 'Enquire & Collect'}
                  </Button>
                </Link>
                <Link href="/static/multisofts/shop" className="contents">
                  <Button
                    variant="secondary"
                    className="px-12 py-8 text-xl font-black uppercase tracking-widest"
                  >
                    Back to Shop
                  </Button>
                </Link>
              </div>

              <div className="rounded-3xl border border-orange-500/30 bg-orange-500/10 p-6 flex items-center gap-4">
                <span className="text-2xl">⚠️</span>
                <p className="text-sm font-bold text-accent">
                  Currently available for offline purchase/pre-booking only. Online ordering coming
                  soon!
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      <section className="bg-surface/50 border-y border-divider py-24 px-6 overflow-hidden">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
            <div>
              <span className="text-sm font-black uppercase tracking-widest text-primary mb-2 block">
                Curated Selection
              </span>
              <h2 className="text-4xl md:text-5xl font-black tracking-tight">Related Products</h2>
            </div>
            <Link
              href="/static/multisofts/shop"
              className="text-primary font-black uppercase tracking-widest hover:underline"
            >
              View All Hardware →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {relatedProducts.map((p) => (
              <ProductCard
                key={p.id}
                productId={p.id}
                name={p.name}
                price={p.price}
                image={p.image}
                stockStatus={p.stockStatus === 'pre-book' ? 'pre-order' : 'in-stock'}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
