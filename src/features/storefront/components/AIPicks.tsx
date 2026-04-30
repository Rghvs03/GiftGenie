"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Sparkles, Plus, ArrowUpRight } from "lucide-react";

const aiPicks = [
  {
    id: 1,
    name: "The Radiance Collection",
    match: "98% Match",
    description: "A complete 5-step ritual for the ultimate glow.",
    image:
      "https://images.unsplash.com/photo-1570194065650-d99fb4b8ccb0?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: 2,
    name: "Sonic Silence Pro",
    match: "94% Match",
    description: "Adaptive noise-cancelling for the focus seeker.",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: 3,
    name: "Legacy Leather Journal",
    match: "91% Match",
    description: "Hand-stitched Italian leather with premium vellum.",
    image:
      "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800",
  },
];

export function AIPicks() {
  return (
    <section className="bg-secondary-container py-32 px-6 md:px-12 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-secondary/20 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-4 mb-6">
              <h2 className="text-4xl md:text-6xl font-serif font-bold text-primary-dark inline-flex items-center gap-3">
                AI-Curated For You{" "}
                <Sparkles
                  className="w-10 h-10 md:w-14 md:h-14 text-secondary shrink-0"
                  strokeWidth={2.5}
                />
              </h2>
            </div>
            <p className="text-lg text-primary-dark/80 font-sans leading-relaxed">
              Based on your profile and recent interactions, GiftGenie has
              handpicked these items that resonate with your unique aesthetic.
            </p>
          </div>

          <div className="bg-surface-white px-5 py-2.5 rounded-full shadow-lg border border-primary-dark/10 flex items-center gap-3 w-fit h-fit">
            <Sparkles className="w-5 h-5 text-secondary" />
            <span className="text-xs font-bold uppercase tracking-widest text-primary-dark">
              AI Verified
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {aiPicks.map((pick, i) => (
            <motion.article
              key={pick.id}
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: i * 0.15 }}
              whileHover={{ y: -7 }}
              className="group bg-surface-white/95 p-5 md:p-6 rounded-[2.25rem] border border-primary-dark/10 shadow-[0_14px_30px_rgba(48,44,61,0.08)] transition-all duration-500 hover:border-primary-dark/20 hover:shadow-[0_24px_44px_rgba(48,44,61,0.14)]"
            >
              <div className="aspect-4/5 rounded-[1.4rem] overflow-hidden mb-6 relative bg-lavender-dim">
                <Image
                  src={pick.image}
                  alt={pick.name}
                  fill
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />

                <div className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-black/45 to-transparent" />

                <div className="absolute top-4 right-4 bg-surface-white/90 backdrop-blur-md px-4 py-2 rounded-full shadow-lg border border-primary-dark/5 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                  <span className="font-bold text-xs text-primary-dark uppercase tracking-wide">
                    {pick.match}
                  </span>
                </div>
              </div>

              <div className="mb-6 px-1">
                <h4 className="font-bold text-2xl text-primary-dark mb-2 leading-tight group-hover:text-secondary transition-colors">
                  {pick.name}
                </h4>
                <p className="text-primary-dark/60 text-base leading-relaxed font-sans">
                  {pick.description}
                </p>
              </div>

              <div className="mt-auto rounded-2xl bg-surface p-3.5">
                <div className="mb-3 flex items-center justify-between text-xs font-semibold uppercase tracking-widest text-primary-dark/55">
                  <span>Curated Pick</span>
                  <span>Ready to add</span>
                </div>

                <button className="w-full rounded-full bg-primary-dark text-white py-4 px-4 font-bold text-base transition-all duration-300 hover:bg-black flex items-center justify-center gap-2 group-hover:shadow-[0_10px_22px_rgba(48,44,61,0.18)] cursor-pointer">
                  <Plus className="w-5 h-5 transition-transform duration-300 group-hover:rotate-90" />
                  Add to Selection
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
