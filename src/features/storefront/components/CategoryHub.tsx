"use client"

import { motion } from "framer-motion"
import { ArrowRight, Cake, Heart, Home, Wand2, Bell, Baby, GraduationCap } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"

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
  const searchParams = useSearchParams()
  const currentCategory = searchParams.get("category")

  const handleCategoryClick = (catLabel: string) => {
    const slug = catLabel.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-');
    
    // Toggle off if already selected
    if (currentCategory === slug) {
      router.push('/discover', { scroll: false });
    } else {
      router.push(`/discover?category=${slug}`, { scroll: false });
      
      // Gently slide down to Product Grid
      setTimeout(() => {
        const gridSection = document.getElementById("product-grid");
        if (gridSection) {
          const headerOffset = 100;
          const elementPosition = gridSection.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
          
          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
          });
        }
      }, 100);
    }
  };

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
            {categories.map((cat, i) => {
              const slug = cat.label.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-');
              const isSelected = currentCategory === slug;
              
              return (
                <motion.button
                  key={cat.label}
                  onClick={() => handleCategoryClick(cat.label)}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  whileTap={{ scale: 0.95 }}
                  className={`flex-shrink-0 w-36 h-36 rounded-[2rem] flex flex-col items-center justify-center gap-4 border transition-all duration-300 group cursor-pointer shadow-sm
                    ${isSelected 
                      ? 'bg-secondary-container border-secondary shadow-[0_10px_30px_rgba(200,245,64,0.3)] scale-105' 
                      : 'bg-surface-white border-primary-dark/5 shadow-[0_10px_40px_rgba(48,44,61,0.03)] hover:border-secondary/20 hover:shadow-xl hover:-translate-y-2'
                    }`}
                >
                  <cat.icon 
                    className={`w-10 h-10 transition-colors ${isSelected ? 'text-black' : 'text-primary-dark group-hover:text-secondary'}`} 
                    strokeWidth={isSelected ? 2 : 1.5} 
                  />
                  <span className={`font-bold text-sm font-sans transition-colors ${isSelected ? 'text-black' : 'text-primary-dark group-hover:text-secondary'}`}>
                    {cat.label}
                  </span>
                </motion.button>
              );
            })}
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
