"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2, Sparkles, ArrowRight, Lock, Gift } from "lucide-react";
import { toast } from "sonner";

type CartItem = {
  id: string;
  name: string;
  variant: string;
  price: number;
  image: string;
  quantity: number;
};

import { useCartStore } from "@/features/cart/store";
import { useRouter } from "next/navigation";

export function CartClient() {
  const router = useRouter();
  const { items, updateQuantity, removeItem, addItem } = useCartStore();
  const [promoCode, setPromoCode] = useState("");
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch by waiting for mount
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleRemove = (id: string) => {
    removeItem(id);
    toast.success("Item removed from cart");
  };

  const addGiftWrap = () => {
    if (items.some((item) => item.id === "gift-wrap")) {
      toast.info("Gift wrap is already added to your cart!");
      return;
    }

    addItem({
      id: "gift-wrap",
      name: "Premium Gift Wrap",
      variant: "Signature Box & Ribbon",
      price: 499,
      image: "/images/placeholder.png", // Fallback image for gift wrap
      quantity: 1,
    });
    toast.success("Premium Gift Wrap added!");
  };

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const hasItems = items.length > 0;

  if (!hasItems) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <div className="w-48 h-48 bg-primary-dark/5 rounded-full flex items-center justify-center mb-8">
          <Gift className="w-20 h-20 text-primary-dark/30" />
        </div>
        <h2 className="text-4xl md:text-5xl font-serif font-bold mb-4 text-primary-dark">
          Your cart is empty
        </h2>
        <p className="text-primary-dark/50 max-w-sm mx-auto mb-10 font-medium font-sans">
          It looks like you haven't discovered the perfect gift yet. Let our AI curate something special for you.
        </p>
        <Link
          href="/discover"
          className="bg-secondary-container text-black px-10 py-5 rounded-2xl font-bold text-lg hover:scale-105 transition-all shadow-[0_10px_30px_rgb(0,0,0,0.1)]"
        >
          Explore Gifts
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
      {/* Left: Item List */}
      <div className="lg:col-span-8 space-y-6">
        <div className="bg-surface-white rounded-[2rem] p-8 md:p-10 shadow-sm border border-primary-dark/5">
          {items.map((item, index) => (
            <div
              key={item.id}
              className={`flex flex-col md:flex-row gap-8 ${
                index !== items.length - 1 ? "pb-8 border-b border-primary-dark/5 mb-8" : ""
              }`}
            >
              <div className="w-full md:w-40 h-40 rounded-2xl overflow-hidden flex-shrink-0 bg-primary-dark/5 relative">
                <img
                  alt={item.name}
                  className="absolute inset-0 w-full h-full object-cover"
                  src={item.image}
                />
              </div>
              <div className="flex-grow flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-primary-dark font-serif mb-1">
                      {item.name}
                    </h3>
                    <p className="text-sm text-primary-dark/50 mb-4 font-medium font-sans">
                      {item.variant}
                    </p>
                  </div>
                  <p className="text-xl font-bold text-primary-dark font-sans tracking-tight">
                    ₹{item.price.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center bg-primary-dark/5 rounded-full p-1 gap-4">
                    <button
                      onClick={() => updateQuantity(item.id, -1)}
                      className="w-8 h-8 rounded-full bg-surface-white flex items-center justify-center text-primary-dark hover:scale-105 transition-all shadow-sm"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-bold text-sm w-4 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, 1)}
                      className="w-8 h-8 rounded-full bg-surface-white flex items-center justify-center text-primary-dark hover:scale-105 transition-all shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button
                    onClick={() => handleRemove(item.id)}
                    className="text-primary-dark/40 hover:text-red-500 transition-colors flex items-center gap-2 text-xs font-bold uppercase tracking-wider"
                  >
                    <Trash2 className="w-4 h-4" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* AI Recommendation Micro-block */}
        {!items.some((i) => i.id === "gift-wrap") && (
          <div className="bg-secondary-container rounded-[2rem] p-8 flex flex-col md:flex-row items-center gap-6 shadow-sm">
            <div className="bg-white p-4 rounded-full shadow-sm shrink-0">
              <Sparkles className="w-8 h-8 text-secondary-dark" />
            </div>
            <div>
              <p className="text-black font-bold text-lg leading-tight font-serif">
                GiftGenie Suggests: Add "Premium Gift Wrap" for ₹499?
              </p>
              <p className="text-black/70 text-sm mt-1 font-sans font-medium">
                Our AI predicts this is for a special occasion.
              </p>
            </div>
            <button
              onClick={addGiftWrap}
              className="mt-4 md:mt-0 ml-auto bg-primary-dark text-secondary-container px-6 py-3.5 rounded-full font-bold text-sm hover:scale-105 transition-all shadow-md shrink-0 w-full md:w-auto"
            >
              Add to Cart
            </button>
          </div>
        )}
      </div>

      {/* Right: Summary Sidebar */}
      <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-32">
        <div className="bg-surface-white rounded-[2rem] p-6 md:p-10 shadow-sm border border-primary-dark/5">
          <h2 className="text-2xl font-bold text-primary-dark font-serif mb-8">
            Order Summary
          </h2>
          <div className="space-y-4 mb-8 font-sans">
            <div className="flex justify-between items-center">
              <span className="text-primary-dark/60 font-medium">Subtotal</span>
              <span className="text-primary-dark font-bold tracking-tight">
                ₹{subtotal.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-primary-dark/60 font-medium">Delivery</span>
              <span className="text-secondary-dark font-bold uppercase text-[10px] tracking-widest bg-secondary-container/50 px-2.5 py-1 rounded-md">
                Complimentary
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-primary-dark/60 font-medium">Gift Note</span>
              <span className="text-primary-dark font-bold">Included</span>
            </div>
          </div>
          
          <div className="pt-8 border-t border-primary-dark/5 mb-8">
            <div className="flex flex-wrap sm:flex-nowrap justify-between items-baseline sm:items-end gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-primary-dark/40 mb-2">
                  Total
                </p>
                <p className="text-3xl md:text-4xl font-bold text-primary-dark tracking-tight">
                  ₹{subtotal.toLocaleString("en-IN")}
                </p>
              </div>
              <p className="text-[10px] text-primary-dark/40 font-medium italic mb-1.5 w-full sm:w-auto text-right sm:text-left">
                Taxes calculated at checkout
              </p>
            </div>
          </div>
          
          <button 
            onClick={() => router.push('/checkout')}
            className="w-full bg-primary-dark text-white py-4 md:py-5 rounded-full font-bold text-base md:text-lg hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 md:gap-3 shadow-[0_10px_30px_rgb(0,0,0,0.15)] whitespace-nowrap"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-5 h-5 shrink-0" />
          </button>
          
          <div className="mt-8 flex items-center gap-3 justify-center text-primary-dark/40">
            <Lock className="w-4 h-4" />
            <p className="text-[10px] font-bold uppercase tracking-widest">
              Secure Encrypted Payment
            </p>
          </div>
        </div>

        {/* Promo Code */}
        <div className="bg-surface-white rounded-[2rem] p-6 shadow-sm border border-primary-dark/5">
          <div className="flex items-center gap-4">
            <input
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              className="bg-primary-dark/5 border-none outline-none rounded-full px-6 py-3.5 w-full text-sm font-medium text-primary-dark placeholder:text-primary-dark/30 focus:ring-2 focus:ring-primary-dark/20 transition-all"
              placeholder="Promo Code"
              type="text"
            />
            <button 
              onClick={() => {
                if (promoCode.trim()) toast.error("Invalid promo code");
              }}
              className="bg-primary-dark text-white px-6 py-3.5 rounded-full font-bold text-sm hover:scale-105 active:scale-95 transition-all shadow-md shrink-0"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
