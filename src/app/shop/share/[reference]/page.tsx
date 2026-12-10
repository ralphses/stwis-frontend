import type { Metadata } from 'next';
import { ProductShareRedirect } from '@/components/product/ProductShareRedirect';

const SITE_URL = 'https://stwis.com';
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.stwis.com/api';

interface SharedProductPageProps {
  params: Promise<{ reference: string }>;
}

interface ProductResponse {
  success?: boolean;
  data?: {
    product?: {
      title?: string;
      description?: string;
      main_image_url?: string;
      price?: number | string;
      reference?: string;
    };
  };
}

async function getSharedProduct(reference: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/shop/products/${encodeURIComponent(reference)}`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (!response.ok) return null;

    const payload = (await response.json()) as ProductResponse;
    return payload.success === false ? null : payload.data?.product || null;
  } catch {
    return null;
  }
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: SharedProductPageProps): Promise<Metadata> {
  const { reference } = await params;
  const product = await getSharedProduct(reference);
  const title = product?.title || 'STWIS Product';
  const description = product?.description || `View ${title} on STWIS.`;
  const shareUrl = `${SITE_URL}/shop/share/${encodeURIComponent(reference)}`;
  const imageUrl = product?.main_image_url
    ? new URL(product.main_image_url, SITE_URL).toString()
    : `${SITE_URL}/icon.png`;

  return {
    title: `${title} | STWIS`,
    description,
    alternates: { canonical: shareUrl },
    openGraph: {
      type: 'website',
      url: shareUrl,
      siteName: 'STWIS',
      title: `${title} | STWIS`,
      description,
      images: [{ url: imageUrl, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | STWIS`,
      description,
      images: [imageUrl],
    },
  };
}

export default async function SharedProductPage({ params }: SharedProductPageProps) {
  const { reference } = await params;
  return <ProductShareRedirect reference={reference} />;
}
