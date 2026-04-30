"use client";

import { useCallback, useState } from 'react';
import type { ProductSearchFilters, ProductSearchResponse, SearchSource } from '@/features/search/services/types';
import { normalizeQuery } from '@/features/search/services/normalizeQuery';

type SearchState = {
  isLoading: boolean;
  error: string | null;
  response: ProductSearchResponse | null;
};

type SearchOptions = {
  limit?: number;
  page?: number;
  filters?: ProductSearchFilters;
};

export function useProductSearch() {
  const [state, setState] = useState<SearchState>({
    isLoading: false,
    error: null,
    response: null,
  });

  const runSearch = useCallback(
    async (
      query: string,
      source: SearchSource = 'typed',
      options: SearchOptions = {},
    ) => {
      const normalizedInput = normalizeQuery(query);

      if (!normalizedInput) {
        setState({
          isLoading: false,
          error: null,
          response: {
            success: true,
            query,
            normalizedQuery: '',
            source,
            total: 0,
            page: options.page ?? 1,
            limit: options.limit ?? 12,
            products: [],
          },
        });
        return;
      }

      setState((previous) => ({ ...previous, isLoading: true, error: null }));

      try {
        const response = await fetch('/api/search/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: normalizedInput,
            source,
            page: options.page ?? 1,
            limit: options.limit ?? 12,
            filters: options.filters,
          }),
        });

        const data = (await response.json()) as ProductSearchResponse & { message?: string };

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Search failed. Please try again.');
        }

        setState({ isLoading: false, error: null, response: data });
      } catch (error) {
        setState({
          isLoading: false,
          error: error instanceof Error ? error.message : 'Search failed. Please try again.',
          response: null,
        });
      }
    },
    [],
  );

  return {
    ...state,
    runSearch,
  };
}
