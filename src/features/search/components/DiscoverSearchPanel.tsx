"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Mic, Search, SlidersHorizontal } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useProductSearch } from '@/features/search/hooks/useProductSearch';
import { useVoiceSearch } from '@/features/search/hooks/useVoiceSearch';
import { normalizeQuery } from '@/features/search/services/normalizeQuery';
import type { ProductSearchFilters } from '@/features/search/services/types';
import { SearchResultsGrid } from './SearchResultsGrid';

const DEBOUNCE_MS = 450;

const CATEGORY_OPTIONS = [
  'Birthday',
  'Anniversary',
  'Home Decor',
  'Personalized',
  'Festive',
  'Kids & Toys',
  'Thank You',
  'Graduation',
  'Other',
];

const RECIPIENT_OPTIONS = [
  'Mom',
  'Dad',
  'Partner',
  'Friend',
  'Colleague',
  'Child',
  'Grandparent',
  'Sibling',
  'Boss',
  'Anyone',
];

type SearchUiFilters = {
  category: string[];
  recipient: string[];
  priceMin: string;
  priceMax: string;
};

type ParsedUrlState = {
  query: string;
  filters: SearchUiFilters;
};

function parseCsvParam(value: string | null): string[] {
  if (!value) return [];
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseNonNegativeNumber(value: string): number | undefined {
  if (!value.trim()) return undefined;
  const parsed = Number(value);
  if (Number.isNaN(parsed) || parsed < 0) return undefined;
  return parsed;
}

function parseSearchState(searchParams: URLSearchParams): ParsedUrlState {
  const query = searchParams.get('q') ?? '';
  const category = parseCsvParam(searchParams.get('category'));
  const recipient = parseCsvParam(searchParams.get('recipient'));
  const rawPriceMin = searchParams.get('priceMin') ?? '';
  const rawPriceMax = searchParams.get('priceMax') ?? '';

  const priceMin = parseNonNegativeNumber(rawPriceMin) !== undefined ? rawPriceMin : '';
  const priceMax = parseNonNegativeNumber(rawPriceMax) !== undefined ? rawPriceMax : '';

  return {
    query,
    filters: {
      category,
      recipient,
      priceMin,
      priceMax,
    },
  };
}

function areStringArraysEqual(left: string[], right: string[]): boolean {
  if (left.length !== right.length) return false;
  return left.every((value, index) => value === right[index]);
}

function buildFilters(filters: SearchUiFilters): ProductSearchFilters | undefined {
  const category = Array.from(new Set(filters.category));
  const recipient = Array.from(new Set(filters.recipient));
  const priceMin = parseNonNegativeNumber(filters.priceMin);
  const priceMax = parseNonNegativeNumber(filters.priceMax);

  const built: ProductSearchFilters = {};

  if (category.length) built.category = category;
  if (recipient.length) built.recipient = recipient;
  if (priceMin !== undefined) built.priceMin = priceMin;
  if (priceMax !== undefined) built.priceMax = priceMax;

  return Object.keys(built).length ? built : undefined;
}

function buildQueryUrl(
  pathname: string,
  searchParams: URLSearchParams,
  query: string,
  filters: ProductSearchFilters | undefined,
): string {
  const params = new URLSearchParams(searchParams.toString());

  if (query) {
    params.set('q', query);
  } else {
    params.delete('q');
  }

  if (filters?.category?.length) {
    params.set('category', filters.category.join(','));
  } else {
    params.delete('category');
  }

  if (filters?.recipient?.length) {
    params.set('recipient', filters.recipient.join(','));
  } else {
    params.delete('recipient');
  }

  if (typeof filters?.priceMin === 'number') {
    params.set('priceMin', String(filters.priceMin));
  } else {
    params.delete('priceMin');
  }

  if (typeof filters?.priceMax === 'number') {
    params.set('priceMax', String(filters.priceMax));
  } else {
    params.delete('priceMax');
  }

  const next = params.toString();
  return next ? `${pathname}?${next}` : pathname;
}

function makeSearchKey(query: string, filters: ProductSearchFilters | undefined): string {
  return JSON.stringify({
    query,
    category: filters?.category ?? [],
    recipient: filters?.recipient ?? [],
    priceMin: filters?.priceMin ?? null,
    priceMax: filters?.priceMax ?? null,
  });
}

export function DiscoverSearchPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();

  const initialState = useMemo(() => parseSearchState(new URLSearchParams(searchParamsString)), [searchParamsString]);

  const [query, setQuery] = useState(initialState.query);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(initialState.filters.category);
  const [selectedRecipients, setSelectedRecipients] = useState<string[]>(initialState.filters.recipient);
  const [priceMin, setPriceMin] = useState(initialState.filters.priceMin);
  const [priceMax, setPriceMax] = useState(initialState.filters.priceMax);
  const [isFiltersOpen, setIsFiltersOpen] = useState(
    () =>
      initialState.filters.category.length > 0 ||
      initialState.filters.recipient.length > 0 ||
      Boolean(initialState.filters.priceMin) ||
      Boolean(initialState.filters.priceMax),
  );
  const [isDebouncePending, setIsDebouncePending] = useState(false);

  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastExecutedKeyRef = useRef('');

  const { isLoading, error, response, runSearch } = useProductSearch();

  const activeFilters = useMemo(
    () =>
      buildFilters({
        category: selectedCategories,
        recipient: selectedRecipients,
        priceMin,
        priceMax,
      }),
    [priceMax, priceMin, selectedCategories, selectedRecipients],
  );

  const hasActiveFilters = useMemo(
    () => selectedCategories.length > 0 || selectedRecipients.length > 0 || !!priceMin || !!priceMax,
    [priceMax, priceMin, selectedCategories.length, selectedRecipients.length],
  );

  useEffect(() => {
    const parsed = parseSearchState(new URLSearchParams(searchParamsString));
    const parsedHasFilters =
      parsed.filters.category.length > 0 ||
      parsed.filters.recipient.length > 0 ||
      Boolean(parsed.filters.priceMin) ||
      Boolean(parsed.filters.priceMax);

    setQuery((previous) => {
      if (previous === parsed.query) {
        return previous;
      }

      if (previous && normalizeQuery(previous) === parsed.query) {
        return previous;
      }

      return parsed.query;
    });
    setSelectedCategories((previous) =>
      areStringArraysEqual(previous, parsed.filters.category) ? previous : parsed.filters.category,
    );
    setSelectedRecipients((previous) =>
      areStringArraysEqual(previous, parsed.filters.recipient) ? previous : parsed.filters.recipient,
    );
    setPriceMin((previous) => (previous === parsed.filters.priceMin ? previous : parsed.filters.priceMin));
    setPriceMax((previous) => (previous === parsed.filters.priceMax ? previous : parsed.filters.priceMax));
    setIsFiltersOpen((previous) => (parsedHasFilters ? true : previous));
  }, [searchParamsString]);

  const executeSearch = useCallback(
    async (inputQuery: string, source: 'typed' | 'voice', filters: ProductSearchFilters | undefined) => {
      const normalized = normalizeQuery(inputQuery);
      const nextUrl = buildQueryUrl(pathname, new URLSearchParams(searchParamsString), normalized, filters);
      const currentUrl = searchParamsString ? `${pathname}?${searchParamsString}` : pathname;

      if (nextUrl !== currentUrl) {
        router.replace(nextUrl);
      }

      if (!normalized) {
        lastExecutedKeyRef.current = '';
        return;
      }

      const key = makeSearchKey(normalized, filters);
      if (key === lastExecutedKeyRef.current) {
        return;
      }

      lastExecutedKeyRef.current = key;
      await runSearch(normalized, source, { filters });
    },
    [pathname, router, runSearch, searchParamsString],
  );

  const voice = useVoiceSearch({
    onInterimQuery: (interimQuery) => {
      setQuery(interimQuery);
    },
    onFinalQuery: async (finalQuery) => {
      setQuery(finalQuery);
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      setIsDebouncePending(false);
      await executeSearch(finalQuery, 'voice', activeFilters);
    },
  });

  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    const normalized = normalizeQuery(query);
    const nextKey = normalized ? makeSearchKey(normalized, activeFilters) : '';

    if (!normalized) {
      setIsDebouncePending(false);
      void executeSearch(query, 'typed', activeFilters);
      return;
    }

    if (nextKey === lastExecutedKeyRef.current) {
      setIsDebouncePending(false);
      return;
    }

    setIsDebouncePending(true);
    debounceTimerRef.current = setTimeout(() => {
      setIsDebouncePending(false);
      void executeSearch(query, 'typed', activeFilters);
    }, DEBOUNCE_MS);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [activeFilters, executeSearch, query]);

  const toggleCategory = (value: string) => {
    setSelectedCategories((previous) =>
      previous.includes(value) ? previous.filter((item) => item !== value) : [...previous, value],
    );
  };

  const toggleRecipient = (value: string) => {
    setSelectedRecipients((previous) =>
      previous.includes(value) ? previous.filter((item) => item !== value) : [...previous, value],
    );
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedRecipients([]);
    setPriceMin('');
    setPriceMax('');
    setIsFiltersOpen(false);
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    setIsDebouncePending(false);
    await executeSearch(query, 'typed', activeFilters);
  };

  const statusText = useMemo(() => {
    if (voice.status === 'listening') return 'Listening... speak now.';
    if (voice.status === 'processing') return 'Processing voice input...';
    if (voice.error && voice.error.code !== 'network') return voice.error.message;
    if (!voice.isSupported) return 'Voice search is not supported in this browser.';
    return null;
  }, [voice.error, voice.isSupported, voice.status]);

  const activeFilterCount =
    selectedCategories.length +
    selectedRecipients.length +
    (priceMin ? 1 : 0) +
    (priceMax ? 1 : 0);

  return (
    <section className="mx-auto w-full max-w-7xl px-6 pt-28 md:px-12 md:pt-32">
      <div className="rounded-4xl border border-primary-dark/10 bg-secondary-container p-6 shadow-[0_10px_60px_rgba(48,44,61,0.05)] md:p-8">
        <form onSubmit={onSubmit} className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary-dark/50" />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search gifts..."
            className="h-12 w-full rounded-full border border-primary-dark/15 bg-surface pl-12 pr-24 text-sm text-primary-dark outline-none transition-colors placeholder:text-primary-dark/50 focus:border-primary-dark/30"
            aria-label="Search gifts"
          />
          <button
            type="button"
            onClick={voice.triggerVoiceSearch}
            disabled={!voice.isSupported}
            className="absolute right-12 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-primary-dark/70 transition-colors hover:bg-primary-dark/5 hover:text-primary-dark disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Voice search"
          >
            {voice.status === 'listening' && (
              <span className="absolute inset-0 animate-ping rounded-full bg-[#4e6300] opacity-30" />
            )}
            <Mic className={`relative z-10 h-4 w-4 transition-transform duration-300 ${voice.status === 'listening' ? 'scale-110 text-[#4e6300]' : ''}`} />
          </button>
          <button
            type="submit"
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-primary-dark/70 transition-colors hover:bg-primary-dark/5 hover:text-primary-dark"
            aria-label="Run search"
          >
            <Search className="h-4 w-4" />
          </button>
        </form>

        {isDebouncePending ? <p className="mt-3 text-xs text-primary-dark/60">Waiting for you to finish typing…</p> : null}
        {statusText ? <p className="mt-3 text-xs text-primary-dark/60">{statusText}</p> : null}
        {isLoading ? <p className="mt-4 text-sm text-primary-dark/70">Searching gifts...</p> : null}
        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

        {response?.fallbackUsed ? (
          <p className="mt-4 text-xs text-primary-dark/60">Search is running in fallback mode.</p>
        ) : null}

        {response && !isLoading ? (
          <div className="mt-8 space-y-4">
            <p className="text-sm text-primary-dark/70">
              Found <span className="font-semibold text-primary-dark">{response.total}</span> results for{' '}
              <span className="font-semibold text-primary-dark">“{response.normalizedQuery || response.query}”</span>
            </p>

            {response.products.length ? (
              <SearchResultsGrid products={response.products} />
            ) : (
              <div className="rounded-2xl border border-dashed border-primary-dark/20 bg-surface p-6 text-sm text-primary-dark/70">
                No results found. Try “gift for mom” or “birthday gift for dad”.
              </div>
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}
