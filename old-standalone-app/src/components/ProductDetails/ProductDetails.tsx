import { Button, Surface, Tabs } from '@heroui/react';
import type React from 'react';

export interface ProductDetailsProps {
  productId: string;
  name: string;
  price: string;
  description: string;
  specifications: { label: string; value: string }[];
}

export const ProductDetails: React.FC<ProductDetailsProps> = ({
  name,
  price,
  description,
  specifications,
}) => {
  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <div className="grid grid-cols-1 gap-16 lg:grid-cols-2">
        <div className="space-y-8">
          <Surface
            className="aspect-square overflow-hidden rounded-[3rem] shadow-2xl ring-1 ring-divider"
            variant="tertiary"
          >
            <div className="flex h-full items-center justify-center bg-accent/5 text-8xl">📦</div>
          </Surface>
        </div>

        <div className="flex flex-col justify-center">
          <h1 className="mb-4 text-5xl font-black tracking-tight md:text-6xl">{name}</h1>
          <p className="mb-8 text-3xl font-black text-accent">{price}</p>
          <div className="prose prose-lg dark:prose-invert mb-10 max-w-none text-foreground/60">
            {description}
          </div>

          <Button
            variant="primary"
            className="flex-1 py-8 text-xl font-black uppercase tracking-widest shadow-2xl"
          >
            Add to Enterprise Fleet
          </Button>

          <Tabs className="mt-16" defaultSelectedKey="specs">
            <Tabs.ListContainer>
              <Tabs.List aria-label="Product Information">
                <Tabs.Tab id="specs" className="px-8 py-4 text-lg font-bold">
                  Specifications
                  <Tabs.Indicator />
                </Tabs.Tab>
                <Tabs.Tab id="compatibility" className="px-8 py-4 text-lg font-bold">
                  Compatibility
                  <Tabs.Indicator />
                </Tabs.Tab>
              </Tabs.List>
            </Tabs.ListContainer>
            <Tabs.Panel id="specs" className="mt-8">
              <div className="rounded-3xl border border-divider bg-surface/50 p-8">
                <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {specifications.map((spec, i) => (
                    <div
                      // biome-ignore lint/suspicious/noArrayIndexKey: specifications are stable
                      key={i}
                      className="border-b border-divider pb-4"
                    >
                      <dt className="text-xs font-black uppercase tracking-[0.2em] text-foreground/30">
                        {spec.label}
                      </dt>
                      <dd className="mt-2 text-lg font-bold">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Tabs.Panel>
            <Tabs.Panel id="compatibility" className="mt-8">
              <p className="text-lg text-foreground/60">
                Fully compatible with Multisoft Cloud OS, AWS, Azure, and on-premise Kubernetes
                clusters.
              </p>
            </Tabs.Panel>
          </Tabs>
        </div>
      </div>
    </section>
  );
};
