"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import { Sparkles, Plus } from "lucide-react"

const aiPicks = [
  {
    id: 1,
    name: "The Radiance Collection",
    match: "98% Match",
    description: "A complete 5-step ritual for the ultimate glow.",
    image: "https://images.unsplash.com/photo-1570194065650-d99fb4b8ccb0?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: 2,
    name: "Sonic Silence Pro",
    match: "94% Match",
    description: "Adaptive noise-cancelling for the focus seeker.",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: 3,
    name: "Legacy Leather Journal",
    match: "91% Match",
    description: "Hand-stitched Italian leather with premium vellum.",
    image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800"
  }
]

export function AIPicks() {
  return (
    <section className="bg-secondary-container py-32 px-6 md:px-12 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-secondary/20 via-transparent to-transparent pointer-events-none" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-4 mb-6">
              <h2 className="text-4xl md:text-6xl font-serif font-bold text-primary-dark inline-flex items-center gap-3">
                AI-Curated For You <Sparkles className="w-10 h-10 md:w-14 md:h-14 text-secondary shrink-0" strokeWidth={2.5} />
              </h2>
            </div>
            <p className="text-lg text-primary-dark/80 font-sans leading-relaxed">
              Based on your profile and recent interactions, GiftGenie has handpicked these items that resonate with your unique aesthetic.
            </p>
          </div>
          
          <div className="bg-surface-white px-5 py-2.5 rounded-full shadow-lg border border-primary-dark/10 flex items-center gap-3 w-fit h-fit">
            <Sparkles className="w-5 h-5 text-secondary" />
            <span className="text-xs font-bold uppercase tracking-widest text-primary-dark">AI Verified</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {aiPicks.map((pick, i) => (
            <motion.div 
              key={pick.id}
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: i * 0.15 }}
              className="bg-surface-white p-6 md:p-8 rounded-[2.5rem] shadow-2xl shadow-secondary-dim/10 hover:-translate-y-3 transition-transform duration-500 ease-out border border-primary-dark/5"
            >
              <div className="aspect-[4/5] rounded-2xl overflow-hidden mb-8 relative bg-lavender-dim">
                <Image 
                  src={pick.image} 
                  alt={pick.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                
                {/* AI Match floating pill */}
                <div className="absolute top-4 right-4 bg-surface-white/90 backdrop-blur-md px-4 py-2 rounded-full shadow-lg border border-primary-dark/5 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                  <span className="font-bold text-xs text-primary-dark uppercase tracking-wide">{pick.match}</span>
                </div>
              </div>
              
              <div className="mb-8">
                <h4 className="font-bold text-2xl text-primary-dark mb-3">{pick.name}</h4>
                <p className="text-primary-dark/60 text-base leading-relaxed font-sans">{pick.description}</p>
              </div>
              
              <button className="w-full bg-primary-dark text-white py-5 rounded-full font-bold text-lg hover:bg-black transition-colors flex items-center justify-center gap-2 group">
                <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                Add to Selection
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
