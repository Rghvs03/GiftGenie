import type { IProduct } from '@/server/models/Product';

export type TypesenseProductDocument = {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  tags?: string[];
  occasion?: string[];
  recipient?: string[];
  searchKeywords?: string[];
  price: number;
  stock: number;
  published: boolean;
  featured?: boolean;
  rating?: number;
  reviewCount?: number;
  images?: string[];
  createdAt?: number;
};

export function mapProductToTypesenseDoc(product: IProduct): TypesenseProductDocument {
  const primaryVariant = product.variants?.[0];
  
  return {
    id: String(product._id),
    name: product.name,
    slug: product.slug,
    description: product.description,
    category: product.category,
    tags: product.giftingProfile?.vibes || [],
    occasion: product.giftingProfile?.occasions || [],
    recipient: product.giftingProfile?.recipients || [],
    searchKeywords: product.searchKeywords,
    price: primaryVariant?.price || 0,
    stock: primaryVariant?.stock || 0,
    published: product.published,
    featured: product.featured,
    rating: product.rating,
    reviewCount: product.reviewCount,
    images: primaryVariant?.images || [],
    createdAt: product.createdAt ? new Date(product.createdAt).getTime() : Date.now(),
  };
}
