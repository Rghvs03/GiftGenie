export type SearchSource = 'typed' | 'voice';

export type ProductSearchFilters = {
  category?: string[];
  occasion?: string[];
  recipient?: string[];
  priceMin?: number | null;
  priceMax?: number | null;
  featured?: boolean | null;
};

export type ProductSearchRequest = {
  query: string;
  page?: number;
  limit?: number;
  source?: SearchSource;
  filters?: ProductSearchFilters;
};

export type ProductSearchResultItem = {
  id: string;
  name: string;
  slug: string;
  price: number;
  images: string[];
  rating: number;
  reviewCount: number;
  category: string;
  recipient: string[];
  occasion: string[];
  description: string;
};

export type ProductSearchResponse = {
  success: boolean;
  query: string;
  normalizedQuery: string;
  source: SearchSource;
  total: number;
  page: number;
  limit: number;
  products: ProductSearchResultItem[];
  fallbackUsed?: boolean;
};
