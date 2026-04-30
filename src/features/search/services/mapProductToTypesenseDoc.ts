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
  return {
    id: String(product._id),
    name: product.name,
    slug: product.slug,
    description: product.description,
    category: product.category,
    tags: product.tags,
    occasion: product.occasion,
    recipient: product.recipient,
    searchKeywords: product.searchKeywords,
    price: product.price,
    stock: product.stock,
    published: product.published,
    featured: product.featured,
    rating: product.rating,
    reviewCount: product.reviewCount,
    images: product.images,
    createdAt: product.createdAt ? new Date(product.createdAt).getTime() : undefined,
  };
}
