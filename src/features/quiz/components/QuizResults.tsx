"use client";

import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, MessageCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState, useEffect, useCallback } from "react";
import { ProductCard } from "@/components/shared/ProductCard";
import { useUiStore } from "@/store/uiStore";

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

type QuizResultsProps = {
  products: Product[];
  onRetry: () => void;
  onClose: () => void;
};

export function QuizResults({ products, onRetry, onClose }: QuizResultsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { openChatbot } = useUiStore();
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    checkScroll();
    const resizeObserver = new ResizeObserver(checkScroll);
    resizeObserver.observe(el);
    
    return () => {
      resizeObserver.disconnect();
    };
  }, [products, checkScroll]);

  const scroll = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const scrollAmount = el.clientWidth * 0.8;
    el.scrollBy({ left: dir === "left" ? -scrollAmount : scrollAmount, behavior: "smooth" });
  };

  if (!products || products.length === 0) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-surface">
        <div className="text-6xl mb-6">🔍</div>
        <h2 className="text-2xl font-serif font-bold text-primary-dark mb-2">No matches found</h2>
        <button onClick={onRetry} className="px-8 py-3 rounded-full bg-primary-dark text-white font-bold">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center bg-surface overflow-hidden max-h-[100dvh]">
      {/* Header - Compacted vertical padding */}
      <header className="w-full text-center py-2 md:py-6 shrink-0 z-20">
        <h2 className="text-xl sm:text-2xl md:text-4xl font-serif font-bold text-primary-dark">
          Handpicked, Just for Them
        </h2>
        <p className="text-[10px] md:text-xs text-primary-dark/40 mt-0.5 italic">
          Thoughtful gifts curated precisely for your special someone.
        </p>
      </header>

      {/* Carousel Area - Rigid flex-1 to prevent overflow */}
      <main className="relative flex-1 w-full min-h-0 flex items-center overflow-hidden">
        {/* Desktop Arrows */}
        {canScrollLeft && (
          <button 
            onClick={() => scroll("left")}
            className="absolute left-4 z-30 w-10 h-10 rounded-full bg-white shadow-xl flex items-center justify-center cursor-pointer hover:bg-gray-50 border border-gray-100 hidden lg:flex"
          >
            <ChevronLeft size={20} className="text-primary-dark" />
          </button>
        )}
        {canScrollRight && (
          <button 
            onClick={() => scroll("right")}
            className="absolute right-4 z-30 w-10 h-10 rounded-full bg-white shadow-xl flex items-center justify-center cursor-pointer hover:bg-gray-50 border border-gray-100 hidden lg:flex"
          >
            <ChevronRight size={20} className="text-primary-dark" />
          </button>
        )}

        {/* Scroll Track */}
        <div 
          ref={scrollRef}
          onScroll={checkScroll}
          className="flex overflow-x-auto w-full h-full items-center no-scrollbar snap-x snap-mandatory px-4 md:px-0"
        >
          <div className="flex gap-4 md:gap-8 mx-auto px-6 md:px-24 items-center shrink-0 min-w-full justify-center md:min-w-fit h-full py-2">
            {products.map((product) => (
              <div 
                key={product.id} 
                className="shrink-0 snap-center w-[260px] sm:w-[280px] md:w-[360px] lg:w-[400px] max-h-full flex flex-col justify-center"
              >
                <ProductCard 
                  product={product} 
                  onClick={() => product.slug && window.open(`/product/${product.slug}`, "_blank")}
                />
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer Buttons - Compacted padding */}
      <footer className="w-full flex flex-col sm:flex-row items-center justify-center gap-3 py-4 md:py-6 px-6 shrink-0 z-20">
        <button
          onClick={onRetry}
          className="flex items-center gap-2 px-10 py-3 md:py-4 rounded-full bg-primary-dark text-white font-bold text-xs md:text-sm shadow-xl active:scale-95 transition-all w-full sm:w-auto justify-center"
        >
          <RotateCcw size={16} />
          Try Another Curation
        </button>
        <button
          onClick={openChatbot}
          className="flex items-center gap-2 px-10 py-3 md:py-4 rounded-full bg-white border border-gray-200 text-primary-dark font-bold text-xs md:text-sm active:scale-95 transition-all w-full sm:w-auto justify-center"
        >
          <MessageCircle size={16} />
          Chat with Genie
        </button>
      </footer>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
