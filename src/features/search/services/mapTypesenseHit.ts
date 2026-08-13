import type { ProductSearchResultItem } from './types';

type HitLike = {
  document?: Record<string, unknown>;
};

export function mapTypesenseHit(hit: HitLike): ProductSearchResultItem | null {
  const document = hit.document;
  if (!document) return null;

  const id = String(document.id ?? '');
  const name = String(document.name ?? '');
  const slug = String(document.slug ?? '');

  if (!id || !name || !slug) return null;

  return {
    id,
    name,
    slug,
    price: Number(document.price ?? 0),
    images: Array.isArray(document.images) ? (document.images as string[]) : [],
    rating: Number(document.rating ?? 0),
    reviewCount: Number(document.reviewCount ?? 0),
    category: String(document.category ?? 'Other'),
    recipient: Array.isArray(document.recipient) ? (document.recipient as string[]) : [],
    occasion: Array.isArray(document.occasion) ? (document.occasion as string[]) : [],
    description: String(document.description ?? ''),
  };
}
