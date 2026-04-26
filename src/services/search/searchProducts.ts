import { connectDB } from '@/lib/db';
import { getTypesenseClient, getTypesenseCollectionName, isTypesenseConfigured } from '@/lib/typesense';
import Product from '@/models/Product';
import { buildTypesenseQuery } from './buildTypesenseQuery';
import { mapTypesenseHit } from './mapTypesenseHit';
import { normalizeQuery } from './normalizeQuery';
import type { ProductSearchRequest, ProductSearchResponse, ProductSearchResultItem } from './types';

function safePage(value: number | undefined): number {
  return Math.max(1, value ?? 1);
}

function safeLimit(value: number | undefined): number {
  return Math.max(1, Math.min(value ?? 12, 48));
}

async function fallbackMongoSearch(
  normalizedQuery: string,
  request: ProductSearchRequest,
): Promise<ProductSearchResponse> {
  const page = safePage(request.page);
  const limit = safeLimit(request.limit);

  const filter: Record<string, unknown> = {
    published: true,
    stock: { $gt: 0 },
  };

  if (request.filters?.category?.length) filter.category = { $in: request.filters.category };
  if (request.filters?.occasion?.length) filter.occasion = { $in: request.filters.occasion };
  if (request.filters?.recipient?.length) filter.recipient = { $in: request.filters.recipient };
  if (typeof request.filters?.featured === 'boolean') filter.featured = request.filters.featured;

  if (typeof request.filters?.priceMin === 'number' || typeof request.filters?.priceMax === 'number') {
    filter.price = {};
    if (typeof request.filters?.priceMin === 'number') (filter.price as Record<string, number>).$gte = Math.max(0, request.filters.priceMin);
    if (typeof request.filters?.priceMax === 'number') (filter.price as Record<string, number>).$lte = Math.max(0, request.filters.priceMax);
  }

  const searchFilter = normalizedQuery
    ? { $text: { $search: normalizedQuery }, ...filter }
    : filter;

  const [total, products] = await Promise.all([
    Product.countDocuments(searchFilter),
    Product.find(searchFilter)
      .sort(normalizedQuery ? { score: { $meta: 'textScore' } } : { rating: -1, reviewCount: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
  ]);

  const mapped: ProductSearchResultItem[] = products.map((product: any) => ({
    id: String(product._id),
    name: product.name,
    slug: product.slug,
    price: product.price,
    images: product.images ?? [],
    rating: product.rating ?? 0,
    reviewCount: product.reviewCount ?? 0,
    category: product.category,
    recipient: product.recipient ?? [],
    occasion: product.occasion ?? [],
  }));

  return {
    success: true,
    query: request.query,
    normalizedQuery,
    source: request.source ?? 'typed',
    total,
    page,
    limit,
    products: mapped,
    fallbackUsed: true,
  };
}

export async function searchProducts(request: ProductSearchRequest): Promise<ProductSearchResponse> {
  const normalizedQuery = normalizeQuery(request.query);

  if (!normalizedQuery) {
    return {
      success: true,
      query: request.query,
      normalizedQuery,
      source: request.source ?? 'typed',
      total: 0,
      page: safePage(request.page),
      limit: safeLimit(request.limit),
      products: [],
    };
  }

  await connectDB();

  if (!isTypesenseConfigured()) {
    return fallbackMongoSearch(normalizedQuery, request);
  }

  const page = safePage(request.page);
  const limit = safeLimit(request.limit);
  const searchParams = buildTypesenseQuery(normalizedQuery, request);

  const startedAt = Date.now();

  try {
    const client = getTypesenseClient();
    const collection = getTypesenseCollectionName();

    const result = await client
      .collections(collection)
      .documents()
      .search(searchParams as unknown as Record<string, string | number | boolean>);

    const hits = (result.hits ?? []) as Array<{ document?: Record<string, unknown> }>;
    const products = hits
      .map((hit: { document?: Record<string, unknown> }) => mapTypesenseHit(hit))
      .filter((item: ProductSearchResultItem | null): item is ProductSearchResultItem => Boolean(item));

    const latencyMs = Date.now() - startedAt;
    console.log('[search] success', {
      query: request.query,
      normalizedQuery,
      source: request.source ?? 'typed',
      count: products.length,
      total: result.found ?? 0,
      latencyMs,
      topIds: products.slice(0, 3).map((product: ProductSearchResultItem) => product.id),
      filters: request.filters ?? {},
    });

    return {
      success: true,
      query: request.query,
      normalizedQuery,
      source: request.source ?? 'typed',
      total: result.found ?? 0,
      page,
      limit,
      products,
    };
  } catch (error) {
    console.error('[search] typesense_failed_falling_back', {
      query: request.query,
      normalizedQuery,
      source: request.source ?? 'typed',
      error: error instanceof Error ? error.message : String(error),
    });

    return fallbackMongoSearch(normalizedQuery, request);
  }
}
