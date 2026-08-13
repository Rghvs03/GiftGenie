"use client";

import { motion } from "framer-motion";
import { ShoppingBag, Sparkles, Rocket, ArrowRight } from "lucide-react";
import Link from "next/link";

export function ShopOwnersComingSoon() {
  return (
    <div className="min-h-screen bg-[#FAFAF9] flex flex-col items-center justify-center px-6 pt-24 pb-12 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-24 -left-24 w-96 h-96 bg-[#C9F540] rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            rotate: [0, -90, 0],
            opacity: [0.05, 0.15, 0.05],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-24 -right-24 w-[30rem] h-[30rem] bg-secondary-container rounded-full blur-3xl"
        />
      </div>

      <div className="max-w-3xl w-full text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C9F540]/10 border border-[#C9F540]/20 text-primary-dark/70 text-xs font-bold uppercase tracking-widest mb-8"
        >
          <Sparkles size={14} className="text-[#C9F540]" />
          Merchant Platform
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-5xl md:text-7xl font-serif font-bold text-primary-dark tracking-tight mb-6 leading-tight"
        >
          Empower Your Shop <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-dark via-primary-dark/70 to-primary-dark/40">
            With AI Intelligence
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-lg md:text-xl text-primary-dark/60 mb-12 max-w-2xl mx-auto font-sans leading-relaxed"
        >
          We&apos;re building the ultimate dashboard for modern curators. Manage
          inventory, track AI recommendations, and scale your boutique with
          data-driven insights.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <div className="relative group w-full sm:w-auto">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-[#C9F540] to-secondary-container rounded-full blur opacity-30 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
            <button className="relative w-full sm:w-auto px-10 py-5 bg-primary-dark text-white rounded-full font-bold text-lg flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer">
              Join the Waitlist
              <Rocket size={20} className="text-[#C9F540]" />
            </button>
          </div>
          
          <Link 
            href="/"
            className="flex items-center gap-2 text-primary-dark/80 font-bold hover:text-primary-dark transition-colors group"
          >
            Back to Shop
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>

        {/* Feature Preview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-24">
          {[
            {
              title: "Smart Inventory",
              desc: "Predict trends before they happen.",
              icon: <ShoppingBag size={24} />,
            },
            {
              title: "AI Analytics",
              desc: "See what your customers love.",
              icon: <Sparkles size={24} />,
            },
            {
              title: "Global Reach",
              desc: "Sell to the world effortlessly.",
              icon: <Rocket size={24} />,
            },
          ].map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 + i * 0.1 }}
              className="p-8 rounded-3xl bg-white border border-black/5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all text-left group"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#C9F540]/10 flex items-center justify-center text-primary-dark mb-6 group-hover:bg-[#C9F540] transition-colors">
                {item.icon}
              </div>
              <h3 className="font-serif font-bold text-xl mb-2 text-primary-dark">
                {item.title}
              </h3>
              <p className="text-sm text-primary-dark/60 font-medium">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Footer-like text */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1 }}
        className="mt-24 text-[10px] uppercase font-bold tracking-[0.2em] text-primary-dark/30"
      >
        GiftGenie for Merchants &bull; Launching Summer 2026
      </motion.div>
    </div>
  );
}
