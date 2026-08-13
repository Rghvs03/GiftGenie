import { connectDB } from '@/server/db';
import { getTypesenseClient, getTypesenseCollectionName, isTypesenseConfigured } from '@/features/search/services/typesense';
import Product from '@/server/models/Product';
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
    description: product.description ?? '',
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

function extractBudgetIntent(query: string, requestFilters: import('./types').ProductSearchFilters = {}): { cleanQuery: string, filters: import('./types').ProductSearchFilters } {
  let cleanQuery = query;
  const filters = { ...requestFilters };

  // Pattern: between X and Y
  const betweenRegex = /(?:between)\s*₹?\$?\s*(\d+)\s*(?:and|to|-)\s*₹?\$?\s*(\d+)\s*(?:rs|rupees|bucks)?/i;
  const betweenMatch = cleanQuery.match(betweenRegex);
  if (betweenMatch) {
    filters.priceMin = parseInt(betweenMatch[1], 10);
    filters.priceMax = parseInt(betweenMatch[2], 10);
    cleanQuery = cleanQuery.replace(betweenMatch[0], '');
  } else {
    // Pattern: under/less than/below X
    const underRegex = /(?:under|less than|below)\s*₹?\$?\s*(\d+)\s*(?:rs|rupees|bucks)?/i;
    const underMatch = cleanQuery.match(underRegex);
    if (underMatch) {
      filters.priceMax = parseInt(underMatch[1], 10);
      cleanQuery = cleanQuery.replace(underMatch[0], '');
    }

    // Pattern: over/more than/above X
    const overRegex = /(?:over|more than|above)\s*₹?\$?\s*(\d+)\s*(?:rs|rupees|bucks)?/i;
    const overMatch = cleanQuery.match(overRegex);
    if (overMatch) {
      filters.priceMin = parseInt(overMatch[1], 10);
      cleanQuery = cleanQuery.replace(overMatch[0], '');
    }
  }

  return { cleanQuery: cleanQuery.replace(/\s+/g, ' ').trim(), filters };
}

export async function searchProducts(request: ProductSearchRequest): Promise<ProductSearchResponse> {
  const { cleanQuery, filters } = extractBudgetIntent(request.query, request.filters);
  const normalizedQuery = normalizeQuery(cleanQuery);
  
  const augmentedRequest = {
    ...request,
    filters,
  };

  if (!normalizedQuery && !filters.priceMax && !filters.priceMin) {
    return {
      success: true,
      query: request.query,
      normalizedQuery,
      source: augmentedRequest.source ?? 'typed',
      total: 0,
      page: safePage(augmentedRequest.page),
      limit: safeLimit(augmentedRequest.limit),
      products: [],
    };
  }

  await connectDB();

  if (!isTypesenseConfigured()) {
    return fallbackMongoSearch(normalizedQuery, augmentedRequest);
  }

  const page = safePage(augmentedRequest.page);
  const limit = safeLimit(augmentedRequest.limit);
  const searchParams = buildTypesenseQuery(normalizedQuery, augmentedRequest);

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
