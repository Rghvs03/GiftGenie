import type { ProductSearchRequest } from './types';

type TypesenseSearchParams = {
  q: string;
  query_by: string;
  query_by_weights: string;
  filter_by: string;
  sort_by: string;
  per_page: number;
  page: number;
  prioritize_exact_match: boolean;
};

function escapeFilterValue(value: string): string {
  return value.replace(/"/g, '\\"');
}

function buildArrayFilter(field: string, values: string[] | undefined): string[] {
  if (!values?.length) return [];
  const sanitized = values.map((value) => `\"${escapeFilterValue(value)}\"`);
  return [`${field}:[${sanitized.join(',')}]`];
}

export function buildTypesenseQuery(
  normalizedQuery: string,
  request: ProductSearchRequest,
): TypesenseSearchParams {
  const limit = Math.max(1, Math.min(request.limit ?? 12, 48));
  const page = Math.max(1, request.page ?? 1);

  const filters = ['published:=true', 'stock:>0'];
  const filterInput = request.filters;

  filters.push(...buildArrayFilter('category', filterInput?.category));
  filters.push(...buildArrayFilter('occasion', filterInput?.occasion));
  filters.push(...buildArrayFilter('recipient', filterInput?.recipient));

  if (typeof filterInput?.featured === 'boolean') {
    filters.push(`featured:=${filterInput.featured}`);
  }
  if (typeof filterInput?.priceMin === 'number') {
    filters.push(`price:>=${Math.max(0, filterInput.priceMin)}`);
  }
  if (typeof filterInput?.priceMax === 'number') {
    filters.push(`price:<=${Math.max(0, filterInput.priceMax)}`);
  }

  return {
    q: normalizedQuery || '*',
    query_by: 'searchKeywords,name,tags,recipient,occasion,description',
    query_by_weights: '12,8,6,5,5,2',
    filter_by: filters.join(' && '),
    sort_by: '_text_match:desc,rating:desc,reviewCount:desc',
    per_page: limit,
    page,
    prioritize_exact_match: true,
  };
}
