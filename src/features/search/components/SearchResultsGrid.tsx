"use client";

import Image from 'next/image';
import type { ProductSearchResultItem } from '@/features/search/services/types';

type SearchResultsGridProps = {
  products: ProductSearchResultItem[];
};

export function SearchResultsGrid({ products }: SearchResultsGridProps) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <article
          key={product.id}
          className="overflow-hidden rounded-3xl border border-primary-dark/10 bg-surface-white shadow-[0_8px_40px_rgba(48,44,61,0.06)]"
        >
          <div className="relative aspect-4/3 bg-lavender-dim/40">
            <Image
              src={product.images[0] || '/images/GiftGenie_Logo.png'}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </div>
          <div className="space-y-2 p-5">
            <h3 className="line-clamp-1 text-lg font-bold text-primary-dark">{product.name}</h3>
            <p className="text-sm text-primary-dark/60">{product.category}</p>
            <p className="text-base font-semibold text-primary-dark">₹{product.price}</p>
            <p className="text-xs text-primary-dark/60">
              Rating {product.rating.toFixed(1)} ({product.reviewCount} reviews)
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}
