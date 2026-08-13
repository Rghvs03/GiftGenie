"use client";

import Image from "next/image";
import {
  Heart,
  ShoppingCart,
  Star,
  Sparkles
} from "lucide-react";
import { motion } from "framer-motion";
import { useCartStore } from "@/features/cart/store";
import { toast } from "sonner";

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

type ProductCardProps = {
  product: Product;
  onClick?: () => void;
  className?: string;
};

import { useRouter } from "next/navigation";

export function ProductCard({ product, onClick, className = "" }: ProductCardProps) {
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // prevent default behavior
    e.stopPropagation(); // prevent Next Link navigation from bubbling
    addItem({
      id: product.id,
      name: product.name,
      variant: "Standard",
      price: product.price,
      image: product.images[0] || "",
      quantity: 1,
    });
    toast.success(`Added ${product.name} to cart`);
  };

  const handleGrabItNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      id: product.id,
      name: product.name,
      variant: "Standard",
      price: product.price,
      image: product.images[0] || "",
      quantity: 1,
    });
    router.push("/checkout");
  };

  const discount = product.discountPercent || (product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0);

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={`group relative bg-white rounded-[1.5rem] md:rounded-[2rem] p-3 md:p-4 shadow-[0_4px_25px_rgb(0,0,0,0.03)] border border-gray-100 flex flex-col gap-3 md:gap-4 w-full h-full transition-all duration-500 hover:shadow-[0_15px_50px_rgb(0,0,0,0.06)] ${className}`}
      onClick={onClick}
    >
      {/* 1. Hero Image Area - Shorter aspect ratio for perfect vertical fit */}
      <div className="relative aspect-[16/9] md:aspect-[21/9] lg:aspect-[21/10] w-full bg-gray-50 rounded-[1.25rem] md:rounded-[1.5rem] overflow-hidden shrink-0 border border-gray-50">
        {/* Floating Badges */}
        <div className="absolute top-2 left-2 md:top-3 md:left-3 z-10 flex gap-1.5">
          {product.featured && (
            <div className="bg-[#c8f540] text-primary-dark px-2.5 py-1 md:px-3 md:py-1 rounded-full text-[8px] md:text-[9px] font-black uppercase tracking-wider shadow-sm">
              New
            </div>
          )}
          <div className="bg-secondary-container backdrop-blur-md text-primary-dark px-2.5 py-1 md:px-3 md:py-1 rounded-full text-[8px] md:text-[9px] font-bold flex items-center gap-1 shadow-sm">
            <Sparkles size={10} className="md:w-2.5 md:h-2.5 text-primary-dark" />
            Premium
          </div>
        </div>

        {/* Wishlist Button */}
        <button className="absolute top-2 right-2 md:top-3 md:right-3 z-10 w-8 h-8 md:w-10 md:h-10 rounded-full bg-white/95 backdrop-blur-md shadow-md flex items-center justify-center text-primary-dark hover:bg-white transition-all active:scale-90">
          <Heart size={16} className="md:w-4 md:h-4 hover:text-secondary transition-colors" />
        </button>

        {product.images?.[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-1000 group-hover:scale-110"
            sizes="(max-width: 768px) 300px, 500px"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">🎁</div>
        )}
      </div>

      {/* 2. Info Grid: Title, Desc, Rating, Cart */}
      <div className="flex flex-col gap-3 md:gap-4 px-0.5">
        <div className="flex justify-between items-start gap-4">
          <div className="flex-1 flex flex-col gap-1">
            <h3 className="font-bold text-sm md:text-lg text-primary-dark font-sans leading-tight line-clamp-1 group-hover:text-secondary transition-colors">
              {product.name}
            </h3>
            <p className="text-[10px] md:text-xs text-primary-dark/40 font-sans line-clamp-2 leading-relaxed italic">
              {product.description}
            </p>
          </div>

          {/* Compact Rating & Cart Box */}
          <div className="flex items-center gap-2 md:gap-3 shrink-0">
            <div className="bg-gray-50 border border-gray-100 p-1.5 md:p-2 rounded-xl md:rounded-xl flex flex-col items-center justify-center min-w-[55px] md:min-w-[70px]">
              <div className="flex items-center gap-1 text-primary-dark font-black text-xs md:text-sm">
                <Star size={12} fill="#4e6300" className="md:w-3 md:h-3 text-[#4e6300]" />
                {product.rating ? Number(product.rating).toFixed(1) : "4.9"}
              </div>
              <span className="text-[7px] md:text-[8px] text-primary-dark/30 font-bold uppercase tracking-tight">
                {product.reviewCount || "250"}+
              </span>
            </div>
            <button 
              onClick={handleAddToCart}
              className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-xl bg-primary-dark text-secondary-container flex items-center justify-center shadow-md hover: transition-colors active:scale-95"
            >
              <ShoppingCart size={18} className="md:w-[20px] md:h-[20px]" />
            </button>
          </div>
        </div>

        {/* 3. Bottom Row: Price & Main CTA */}
        <div className="flex items-center justify-between gap-4 pt-1">
          {/* Prices */}
          <div className="flex items-center gap-3">
            <span className="text-xl md:text-2xl font-black text-primary-dark font-sans">
              ₹{product.price.toLocaleString("en-IN")}
            </span>
            <div className="flex flex-col">
              {product.originalPrice && (
                <span className="text-[10px] md:text-xs text-primary-dark/20 line-through font-medium">
                  ₹{product.originalPrice.toLocaleString("en-IN")}
                </span>
              )}
              {discount > 0 && (
                <span className="bg-[#c8f540] text-primary-dark px-2 py-0.5 rounded-md text-[8px] md:text-[9px] font-black mt-1">
                  {discount}% OFF
                </span>
              )}
            </div>
          </div>

          {/* Final CTA: Grab it Now */}
          <button
            onClick={handleGrabItNow}
            className="flex items-center gap-2 px-6 py-3.5 md:px-8 md:py-4 bg-secondary-container rounded-xl md:rounded-2xl text-black font-bold text-xs md:text-sm shadow-[0_10px_30px_rgb(0,0,0,0.15)] hover:shadow-[0_15px_40px_rgb(0,0,0,0.25)] hover:bg-secondary-container transition-all active:scale-95"
          >
            Grab it Now
            <Sparkles size={16} className="md:w-[16px] md:h-[16px]" fill="currentColor" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
