"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ProductCard } from "@/components/shared/ProductCard";
import { fetchProductsAction, searchProductsAction } from "@/features/storefront/actions";
import { Loader2, Plus } from "lucide-react";

type Product = {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  description: string;
  images: string[];
  slug: string;
  rating?: number;
  reviewCount?: number;
  featured?: boolean;
  tags?: string[];
};

type ProductGridProps = {
  initialProducts: Product[];
  initialHasMore: boolean;
  totalResults?: number;
};

export function ProductGrid({ initialProducts, initialHasMore, totalResults: initialTotal }: ProductGridProps) {
  const searchParams = useSearchParams();
  const currentQuery = searchParams.get("q") || "";
  const currentCategory = searchParams.get("category") || "";
  const sectionRef = useRef<HTMLElement>(null);
  
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [isLoading, setIsLoading] = useState(false);
  const [total, setTotal] = useState(initialTotal || 0);

  // Sync state when server props change (like when category changes)
  useEffect(() => {
    if (!currentQuery) {
      setProducts(initialProducts);
      setHasMore(initialHasMore);
      setTotal(initialTotal || 0);
      setPage(1);
    }
  }, [initialProducts, initialHasMore, initialTotal, currentQuery]);

  // Handle Dynamic Search
  useEffect(() => {
    const handleSearch = async () => {
      // 1. If query is cleared, revert to initial catalog (handled by above effect)
      if (!currentQuery) {
        return;
      }

      // 2. If it's a new search, fetch and scroll
      setIsLoading(true);
      const result = await searchProductsAction(currentQuery, 1);
      
      if (result.success && result.data) {
        setProducts(result.data.products.map((p: any) => ({ ...p, description: "" })));
        setHasMore((result.data.page * result.data.limit) < result.data.total);
        setTotal(result.data.total);
        setPage(1);

        // Smooth scroll to results section
        sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      setIsLoading(false);
    };

    handleSearch();
  }, [currentQuery, initialProducts, initialHasMore, initialTotal]);

  const loadMore = useCallback(async () => {
    if (isLoading || !hasMore) return;
    
    setIsLoading(true);
    const nextPage = page + 1;
    
    let result;
    if (currentQuery) {
      result = await searchProductsAction(currentQuery, nextPage);
    } else {
      result = await fetchProductsAction({ 
        page: nextPage, 
        limit: 12,
        category: currentCategory || undefined
      });
    }
    
    if (result.success && result.data) {
      const newProducts = currentQuery 
        ? (result.data as any).products.map((p: any) => ({ ...p, description: "" }))
        : (result.data as any).products;

      setProducts(prev => {
        const existingIds = new Set(prev.map(p => p.id));
        const deduplicatedNew = newProducts.filter((p: any) => !existingIds.has(p.id));
        return [...prev, ...deduplicatedNew];
      });
      
      const nextHasMore = currentQuery
        ? ((result.data as any).page * (result.data as any).limit) < (result.data as any).total
        : (result.data as any).hasMore;

      setHasMore(nextHasMore);
      setPage(nextPage);
    }
    
    setIsLoading(false);
  }, [page, isLoading, hasMore, currentQuery, currentCategory]);

  return (
    <section 
      id="product-grid" 
      ref={sectionRef}
      className="py-24 px-6 md:px-12 bg-surface min-h-[600px] scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-12">
          <div className="flex flex-col">
            <h2 className="text-3xl md:text-5xl font-serif font-bold text-primary-dark capitalize">
              {currentQuery 
                ? `Results for "${currentQuery}"` 
                : currentCategory 
                  ? `Explore ${currentCategory.replace(/-/g, ' ')} Gifts`
                  : "Explore All Gifts"}
            </h2>
            <p className="text-primary-dark/50 mt-2 font-sans italic">
              {currentQuery 
                ? `We found ${total} treasures matching your search.`
                : currentCategory
                  ? `Curated ${currentCategory.replace(/-/g, ' ')} treasures just for you.`
                  : "Curated treasures for every possible occasion."}
            </p>
          </div>
          
          <div className="text-right hidden md:block">
            <span className="text-xs font-bold uppercase tracking-widest text-primary-dark/30">
              {currentQuery ? `Showing results ${products.length} of ${total}` : `Showing ${products.length} Products`}
            </span>
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
          <AnimatePresence mode="popLayout">
            {products.map((product, i) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: (i % 9) * 0.05 }}
              >
                <ProductCard 
                  product={product} 
                  onClick={() => window.open(`/product/${product.slug}`, "_blank")}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Load More CTA */}
        {hasMore && (
          <div className="mt-20 flex justify-center">
            <button
              onClick={loadMore}
              disabled={isLoading}
              className="group relative flex items-center gap-3 px-10 py-5 bg-primary-dark rounded-full text-white font-bold text-lg shadow-[0_10px_30px_rgb(0,0,0,0.2)] hover:shadow-[0_15px_40px_rgb(0,0,0,0.3)] transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
            >
              <div className="absolute inset-0 bg-secondary opacity-0 group-hover:opacity-10 transition-opacity" />
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Discovering...
                </>
              ) : (
                <>
                  <Plus className="w-6 h-6 transition-transform group-hover:rotate-90" />
                  Load More Treasures
                </>
              )}
            </button>
          </div>
        )}

        {!hasMore && products.length > 0 && (
          <div className="mt-20 text-center">
            <p className="text-primary-dark/30 font-medium italic">
              You've explored the entire vault. More coming soon! ✨
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
