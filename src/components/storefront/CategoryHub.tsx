"use client"

import { motion } from "framer-motion"
import { ArrowRight, Cake, Heart, Home, Wand2, Bell, Baby, GraduationCap } from "lucide-react"
import { useRouter } from "next/navigation"

const categories = [
  { icon: Cake, label: "Birthday" },
  { icon: Heart, label: "Anniversary" },
  { icon: Home, label: "Home Decor" },
  { icon: Wand2, label: "Personalized" },
  { icon: Bell, label: "Festive" },
  { icon: Baby, label: "Kids & Toys" },
  { icon: GraduationCap, label: "Graduation" }
]

export function CategoryHub() {
  const router = useRouter()

  return (
    <section className="bg-surface-dim/30 py-24 px-6 md:px-12 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-primary-dark/50 mb-3 block">
              Curation Hub
            </span>
            <h2 className="text-4xl md:text-5xl font-serif font-bold text-primary-dark">
              Shop by Occasion
            </h2>
          </div>
          
          <button className="text-primary-dark font-bold border-b-2 border-primary-dark hover:text-secondary hover:border-secondary transition-colors pb-1 flex items-center gap-2 group cursor-pointer">
            View All Categories
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Mobile Swipe Indicator */}
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 1, duration: 1 }}
          className="flex md:hidden items-center justify-end gap-1.5 text-primary-dark/40 text-[10px] font-bold uppercase tracking-widest mb-4 pr-2"
        >
          <span>Swipe</span>
          <ArrowRight className="w-3 h-3 animate-pulse" />
        </motion.div>

        {/* Horizontal Drag Carousel */}
        <motion.div 
          className="flex cursor-grab active:cursor-grabbing pb-8"
        >
          <motion.div 
            drag="x"
            dragConstraints={{ right: 0, left: -800 }}
            className="flex gap-6 pl-2"
          >
            {categories.map((cat, i) => (
              <motion.button
                key={cat.label}
                onClick={() => router.push(`/discover?category=${cat.label.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-')}`)}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                className="flex-shrink-0 w-36 h-36 bg-surface-white rounded-[2rem] flex flex-col items-center justify-center gap-4 shadow-[0_10px_40px_rgba(48,44,61,0.03)] border border-primary-dark/5 hover:border-secondary/20 hover:shadow-xl hover:-translate-y-2 transition-all duration-300 group cursor-pointer"
              >
                <cat.icon className="w-10 h-10 text-primary-dark group-hover:text-secondary transition-colors" strokeWidth={1.5} />
                <span className="font-bold text-sm text-primary-dark font-sans group-hover:text-secondary transition-colors">{cat.label}</span>
              </motion.button>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
