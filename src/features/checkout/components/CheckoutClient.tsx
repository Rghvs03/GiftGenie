"use client";

import { useCartStore } from "@/features/cart/store";
import { useEffect, useState } from "react";
import { Lock, Sparkles, ShieldCheck, Package, Smile } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export function CheckoutClient() {
  const { items } = useCartStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const estimatedTax = subtotal * 0.0825; // Example 8.25% tax
  const total = subtotal + estimatedTax;

  const hasGiftWrap = items.some(i => i.id === "gift-wrap");

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 md:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left: Delivery Details Form */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-white p-8 md:p-12 rounded-[2rem] shadow-[0_10px_40px_rgba(48,44,61,0.03)] border border-primary-dark/5">
            <h2 className="text-3xl font-bold mb-8 text-primary-dark font-serif">Delivery Details</h2>
            <form className="space-y-6 font-sans">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-widest text-primary-dark/60">First Name</label>
                  <input 
                    className="w-full bg-primary-dark/5 border-none rounded-2xl px-5 py-4 focus:ring-2 focus:ring-secondary-container outline-none text-primary-dark" 
                    placeholder="Julian" 
                    type="text"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-widest text-primary-dark/60">Last Name</label>
                  <input 
                    className="w-full bg-primary-dark/5 border-none rounded-2xl px-5 py-4 focus:ring-2 focus:ring-secondary-container outline-none text-primary-dark" 
                    placeholder="Verne" 
                    type="text"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-widest text-primary-dark/60">Email Address</label>
                <input 
                  className="w-full bg-primary-dark/5 border-none rounded-2xl px-5 py-4 focus:ring-2 focus:ring-secondary-container outline-none text-primary-dark" 
                  placeholder="julian@example.com" 
                  type="email"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-widest text-primary-dark/60">Street Address</label>
                <input 
                  className="w-full bg-primary-dark/5 border-none rounded-2xl px-5 py-4 focus:ring-2 focus:ring-secondary-container outline-none text-primary-dark" 
                  placeholder="123 Curator Lane, Suite 4B" 
                  type="text"
                />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-widest text-primary-dark/60">City</label>
                  <input 
                    className="w-full bg-primary-dark/5 border-none rounded-2xl px-5 py-4 focus:ring-2 focus:ring-secondary-container outline-none text-primary-dark" 
                    placeholder="Paris" 
                    type="text"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-widest text-primary-dark/60">State</label>
                  <input 
                    className="w-full bg-primary-dark/5 border-none rounded-2xl px-5 py-4 focus:ring-2 focus:ring-secondary-container outline-none text-primary-dark" 
                    placeholder="IDF" 
                    type="text"
                  />
                </div>
                <div className="col-span-2 md:col-span-1 space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-widest text-primary-dark/60">Zip Code</label>
                  <input 
                    className="w-full bg-primary-dark/5 border-none rounded-2xl px-5 py-4 focus:ring-2 focus:ring-secondary-container outline-none text-primary-dark" 
                    placeholder="75001" 
                    type="text"
                  />
                </div>
              </div>
              <div className="pt-4 flex items-center gap-3">
                <input 
                  className="w-5 h-5 rounded border-primary-dark/20 text-secondary-dark focus:ring-secondary-dark" 
                  id="save-info" 
                  type="checkbox"
                />
                <label className="text-sm font-medium text-primary-dark/70" htmlFor="save-info">
                  Save this information for a faster checkout next time.
                </label>
              </div>
            </form>
          </div>

          <div className="bg-secondary-container/30 p-8 rounded-[2rem] flex items-start gap-4">
            <Sparkles className="w-6 h-6 text-secondary-dark flex-shrink-0 mt-1" />
            <div>
              <h4 className="font-bold text-black font-serif">AI Gifting Concierge Active</h4>
              <p className="text-sm text-black/70 mt-1 font-sans font-medium">
                {hasGiftWrap 
                  ? "We've added your premium gift wrap and an AI-optimized handwritten note to your order."
                  : "We're preparing your curated selection with precision. Our algorithms ensure a perfect unboxing experience."}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Order Summary Sticky Card */}
        <aside className="lg:col-span-5 lg:sticky lg:top-32 space-y-6">
          <div className="bg-white p-8 rounded-[2rem] shadow-[0_10px_40px_rgba(48,44,61,0.03)] border border-primary-dark/5">
            <h3 className="text-2xl font-bold mb-6 text-primary-dark font-serif">Order Summary</h3>
            
            <div className="space-y-6 mb-8 max-h-64 overflow-y-auto pr-2 no-scrollbar">
              {items.length === 0 ? (
                <p className="text-sm font-medium text-primary-dark/50 italic">Your cart is empty.</p>
              ) : (
                items.map(item => (
                  <div key={item.id} className="flex gap-4">
                    <div className="w-20 h-20 rounded-2xl bg-primary-dark/5 flex-shrink-0 overflow-hidden relative">
                      <img 
                        className="w-full h-full object-cover absolute inset-0" 
                        alt={item.name} 
                        src={item.image}
                      />
                    </div>
                    <div className="flex-grow flex flex-col justify-center">
                      <div className="flex justify-between items-start">
                        <h5 className="font-bold text-primary-dark font-serif">{item.name}</h5>
                        <span className="font-bold text-primary-dark font-sans tracking-tight">
                          ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                        </span>
                      </div>
                      <p className="text-xs text-primary-dark/50 mt-1 italic font-sans font-medium">{item.variant}</p>
                      <p className="text-xs text-primary-dark/50 font-sans font-bold">Qty: {item.quantity}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-3 border-t border-primary-dark/5 pt-6 font-sans font-medium">
              <div className="flex justify-between text-sm text-primary-dark/60">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-sm text-primary-dark/60">
                <span>Shipping</span>
                <span className="text-secondary-dark font-bold uppercase tracking-wider text-xs">FREE</span>
              </div>
              <div className="flex justify-between text-sm text-primary-dark/60">
                <span>Estimated Tax (8.25%)</span>
                <span>₹{Math.round(estimatedTax).toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-xl font-bold text-primary-dark pt-4 border-t border-primary-dark/5 mt-4 tracking-tight">
                <span>Total</span>
                <span>₹{Math.round(total).toLocaleString("en-IN")}</span>
              </div>
            </div>

            <div className="mt-8">
              <button 
                onClick={() => toast.success("Razorpay Integration Coming Soon!")}
                className="w-full bg-primary-dark text-white py-5 rounded-full font-bold text-lg flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98] transition-all duration-150 shadow-[0_10px_30px_rgb(0,0,0,0.15)]"
              >
                <Lock className="w-5 h-5" />
                Pay Securely with Razorpay
              </button>
              <p className="text-[10px] text-center text-primary-dark/40 uppercase font-bold tracking-widest mt-6">
                Encrypted 256-bit SSL Connection
              </p>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="flex justify-between items-center px-4 grayscale opacity-40">
            <div className="flex flex-col items-center gap-2">
              <ShieldCheck className="w-7 h-7 text-primary-dark" />
              <span className="text-[9px] font-bold uppercase tracking-tighter text-primary-dark">Verified</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Package className="w-7 h-7 text-primary-dark" />
              <span className="text-[9px] font-bold uppercase tracking-tighter text-primary-dark">Fast Ship</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Smile className="w-7 h-7 text-primary-dark" />
              <span className="text-[9px] font-bold uppercase tracking-tighter text-primary-dark">Gifts Loved</span>
            </div>
          </div>
        </aside>
      </div>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
