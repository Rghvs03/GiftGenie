"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import { Flame } from "lucide-react"

const trendingProducts = [
  {
    id: 1,
    name: "Aromatherapy Ritual Kit",
    category: "Sustainable Wellness",
    price: "$85.00",
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&q=80&w=800",
    tag: "New Arrival",
    tagColor: "bg-primary-dark text-white"
  },
  {
    id: 2,
    name: "Modern Oak Hub",
    category: "Smart Living",
    price: "$120.00",
    image: "https://images.unsplash.com/photo-1507646872324-ee8e0ec3d289?auto=format&fit=crop&q=80&w=800",
    tag: "Bestseller",
    tagColor: "bg-secondary-container text-secondary-dim"
  },
  {
    id: 3,
    name: "Sculptural Vase Duo",
    category: "Artist Series",
    price: "$64.00",
    image: "https://images.unsplash.com/photo-1612152605330-019672c21dc3?auto=format&fit=crop&q=80&w=800",
    tag: "Trending",
    tagColor: "bg-primary-dark text-white"
  },
  {
    id: 4,
    name: "The Horizon Timepiece",
    category: "Handcrafted",
    price: "$290.00",
    image: "https://images.unsplash.com/photo-1524592094714-a5764260b015?auto=format&fit=crop&q=80&w=800",
    tag: "Rare Find",
    tagColor: "bg-secondary-container text-secondary-dim"
  }
]

export function TrendingGrid() {
  return (
    <section className="py-32 px-6 md:px-12 bg-surface">
      <div className="max-w-7xl mx-auto bg-surface-white p-8 md:p-16 rounded-[3rem] shadow-[0_10px_60px_rgba(48,44,61,0.02)] border border-primary-dark/5">
        <div className="flex flex-col items-center text-center mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-primary-dark/50 mb-3 block">
            Most Loved
          </span>
          <h2 className="text-4xl md:text-5xl font-serif font-bold text-primary-dark inline-flex items-center justify-center gap-3">
            Trending Gifts <Flame className="w-10 h-10 md:w-12 md:h-12 text-secondary" strokeWidth={2.5} />
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {trendingProducts.map((product, i) => (
            <motion.div 
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group cursor-pointer flex flex-col"
            >
              <div className="relative overflow-hidden rounded-2xl aspect-[4/5] mb-6 bg-lavender-dim/20">
                <Image 
                  src={product.image} 
                  alt={product.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                />
                
                <div className={`absolute top-4 left-4 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest z-10 backdrop-blur-sm ${product.tagColor}`}>
                  {product.tag}
                </div>
              </div>
              
              <div className="px-2">
                <h3 className="font-bold text-lg md:text-xl mb-1 text-primary-dark group-hover:text-secondary transition-colors">
                  {product.name}
                </h3>
                <p className="text-primary-dark/50 text-sm mb-3 font-sans">
                  {product.category}
                </p>
                <p className="font-bold text-primary-dark">
                  {product.price}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
