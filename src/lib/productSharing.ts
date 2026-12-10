import { Product } from '@/types';

export function getPublicProductUrl(product: Pick<Product, 'reference'>): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://stwis.com';
  return `${origin}/shop/share/${encodeURIComponent(product.reference)}`;
}

export function getProductShareText(product: Pick<Product, 'title'>): string {
  return `Check out ${product.title} on STWIS.`;
}

export function getProductWhatsAppUrl(product: Pick<Product, 'reference' | 'title'>): string {
  const message = `${getProductShareText(product)}\n${getPublicProductUrl(product)}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function getProductFacebookUrl(product: Pick<Product, 'reference'>): string {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(getPublicProductUrl(product))}`;
}
