import config from '@payload-config';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPayload } from 'payload';
import { PremiumHero } from '@/components/PremiumHero';
import { PrimitiveRichText } from '@/components/payload/RichText/PrimitiveRichText';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const payload = await getPayload({ config });

  const { docs } = await payload.find({
    collection: 'policies',
    where: {
      slug: {
        equals: slug,
      },
    },
  });

  if (!docs[0]) return {};

  const policy = docs[0];

  return {
    title: policy.seo?.metaTitle || policy.title,
    description: policy.seo?.metaDescription || policy.subtitle,
  };
}

export default async function PolicyPage({ params }: PageProps) {
  const { slug } = await params;
  const payload = await getPayload({ config });

  const { docs } = await payload.find({
    collection: 'policies',
    where: {
      slug: {
        equals: slug,
      },
    },
  });

  if (!docs[0]) {
    notFound();
  }

  const policy = docs[0];

  return (
    <main className="flex flex-col min-h-screen">
      {policy.layout?.map((block: any) => {
        if (block.blockType === 'premiumHero') {
          return (
            <PremiumHero
              key={block.id}
              title={block.title || policy.title}
              subtitle={block.subtitle || policy.subtitle || ''}
              variant={block.variant || 'minimal'}
              padding="relaxed"
            />
          );
        }
        if (block.blockType === 'contentBlock') {
          return (
            <section key={block.id} className="py-24 px-6 max-w-4xl mx-auto w-full">
              <div className="prose prose-lg dark:prose-invert max-w-none">
                <PrimitiveRichText data={block.content} enableGutter={false} />
              </div>
            </section>
          );
        }
        return null;
      })}

      <section className="pb-24 px-6 max-w-4xl mx-auto w-full">
        <div className="p-12 rounded-[2.5rem] bg-surface/50 border border-divider backdrop-blur-xl text-center">
          <h3 className="text-2xl font-black uppercase tracking-tighter mb-4">Have Questions?</h3>
          <p className="text-foreground/60 mb-8">
            If you have any questions regarding our policies, please contact us at
            info@multisofts.com
          </p>
          <a
            href="mailto:info@multisofts.com"
            className="inline-flex h-14 items-center justify-center px-10 rounded-2xl bg-accent text-accent-foreground font-black uppercase tracking-widest shadow-xl transition-all hover:scale-105 active:scale-95"
          >
            Email Support
          </a>
        </div>
      </section>
    </main>
  );
}

export async function generateStaticParams() {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: 'policies',
    limit: 100,
    select: {
      slug: true,
    },
  });

  return docs.map((doc) => ({
    slug: doc.slug,
  }));
}
