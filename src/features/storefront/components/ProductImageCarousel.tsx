"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";

export function ProductImageCarousel({
  images,
  alt,
}: {
  images: string[];
  alt: string;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    if (!containerRef.current) return;
    
    // Calculate the current index based on scroll position
    const scrollLeft = containerRef.current.scrollLeft;
    const width = containerRef.current.clientWidth;
    const newIndex = Math.round(scrollLeft / width);
    
    if (newIndex !== currentIndex) {
      setCurrentIndex(newIndex);
    }
  };

  const scrollTo = (index: number) => {
    if (!containerRef.current) return;
    
    const width = containerRef.current.clientWidth;
    containerRef.current.scrollTo({
      left: width * index,
      behavior: "smooth"
    });
    setCurrentIndex(index);
  };

  if (!images || images.length === 0) {
    images = ["/images/placeholder.png"];
  }

  return (
    <div className="bg-surface-white rounded-[2rem] overflow-hidden relative w-full aspect-square lg:aspect-auto lg:h-[calc(100vh-12rem)] max-h-[700px] shadow-sm border border-primary-dark/5">
      {/* Carousel Container */}
      <div 
        ref={containerRef}
        onScroll={handleScroll}
        className="flex w-full h-full overflow-x-auto snap-x snap-mandatory no-scrollbar"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        <style dangerouslySetInnerHTML={{__html: `
          .no-scrollbar::-webkit-scrollbar { display: none; }
        `}} />
        {images.map((img, idx) => (
          <div key={idx} className="w-full h-full shrink-0 flex items-center justify-center p-8 snap-center group">
            <img
              src={img}
              alt={`${alt} - View ${idx + 1}`}
              className="max-w-full max-h-full w-auto h-auto rounded-3xl mix-blend-multiply transition-transform duration-700 ease-out shadow-sm group-hover:scale-105"
              draggable={false}
            />
          </div>
        ))}
      </div>

      {/* Pagination Dots */}
      {images.length > 1 && (
        <div className="absolute bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 flex gap-3 z-10">
          {images.map((_, idx) => (
            <button
              key={idx}
              onClick={() => scrollTo(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                currentIndex === idx
                  ? "bg-primary-dark scale-110"
                  : "bg-primary-dark/20 hover:bg-primary-dark/40"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
