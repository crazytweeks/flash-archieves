import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductDetail } from '@/components/ProductDetail/ProductDetail';
import { products } from '@/data/products.data';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = products.find((p) => p.id === slug);

  if (!product) return {};

  return {
    title: `${product.name} | Multisoft Solutions`,
    description: `Purchase refurbished ${product.name}. ${product.description}`,
  };
}

export async function generateStaticParams() {
  return products.map((product) => ({
    slug: product.id,
  }));
}

export default async function MultisoftProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = products.find((p) => p.id === slug);

  if (!product) {
    notFound();
  }

  return (
    <main className="flex flex-col">
      <ProductDetail product={product} />
    </main>
  );
}
