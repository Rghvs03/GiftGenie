"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingCart, View, Sparkles } from "lucide-react";
import { toast } from "sonner"; // Assuming sonner is used for toasts, if not I'll create a basic UI state

import { useCartStore } from "@/features/cart/store";
import { useRouter } from "next/navigation";

export function ProductActions({ product }: { product: any }) {
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((state) => state.addItem);
  const router = useRouter();

  const increment = () => setQuantity(q => q + 1);
  const decrement = () => setQuantity(q => (q > 1 ? q - 1 : 1));

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      variant: "Standard",
      price: product.price,
      image: product.image || "/images/placeholder.png",
      quantity: quantity,
    });
    toast.success(`Added ${quantity} ${product.name} to cart`);
    router.push("/cart");
  };

  const handleTryInAR = () => {
    toast.success("✨ AR Experience coming soon!", {
      description: "We are bringing immersive AR to GiftGenie soon.",
    });
  };

  const handleGrabItNow = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image || "/images/placeholder.png",
      variant: "Standard",
      quantity: quantity
    });
    router.push("/checkout");
  };

  return (
    <div className="space-y-8 flex-grow flex flex-col">
      {/* Quantity Stepper */}
      <div className="flex flex-col gap-3">
        <span className="text-xs font-bold uppercase text-primary-dark/60 tracking-wider">Quantity</span>
        <div className="flex items-center gap-6 bg-primary-dark/5 w-fit p-1 rounded-full">
          <button 
            onClick={decrement}
            className="w-10 h-10 rounded-full bg-surface-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all text-primary-dark shadow-sm"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="text-lg font-semibold w-6 text-center">{quantity}</span>
          <button 
            onClick={increment}
            className="w-10 h-10 rounded-full bg-surface-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all text-primary-dark shadow-sm"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-4 mt-auto pt-8">
        <div className="flex items-stretch gap-4 h-14 md:h-16">
          {/* Grab it Now (60%) */}
          <button 
            onClick={handleGrabItNow}
            className="flex-[6] flex items-center justify-center gap-2 bg-secondary-container rounded-2xl text-black font-bold text-sm md:text-base shadow-[0_10px_30px_rgb(0,0,0,0.15)] hover:shadow-[0_15px_40px_rgb(0,0,0,0.25)] hover:bg-secondary-container transition-all active:scale-95"
          >
            Grab it Now
            <Sparkles size={18} fill="currentColor" />
          </button>
          
          {/* Add to Cart Icon (40%) */}
          <button 
            onClick={handleAddToCart}
            className="flex-[4] rounded-2xl bg-primary-dark text-secondary-container flex items-center justify-center shadow-md hover:scale-[1.02] active:scale-95 transition-all"
          >
            <ShoppingCart size={24} />
          </button>
        </div>
        
        <div className="relative">
          <button 
            onClick={handleTryInAR}
            className="w-full border-2 border-primary-dark text-primary-dark rounded-full py-4 px-8 font-bold text-lg hover:bg-primary-dark/5 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <span>Try in AR</span>
            <View className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
