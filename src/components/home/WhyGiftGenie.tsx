"use client"

import { motion, Variants } from "framer-motion"
import { Brain, Sparkles, Box, Clock } from "lucide-react"

export function WhyGiftGenie() {
  const container: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  }

  const item: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
  }

  return (
    <section className="bg-lavender-dim py-32 px-6">
      <div className="mx-auto max-w-7xl">
        <div className="text-center mb-20">
          <span className="text-xs font-bold tracking-widest uppercase text-primary-dark/50 mb-4 block">
            The Advantage
          </span>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-primary-dark">
            Why GiftGenie?
          </h2>
        </div>

        <motion.div 
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto"
        >
          {/* Card 1 */}
          <motion.div variants={item} className="bg-surface-white rounded-3xl p-10 md:p-12 hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(48,44,61,0.06)] transition-all duration-300">
            <div className="bg-neon h-12 w-12 rounded-full flex items-center justify-center mb-8">
              <Brain className="h-6 w-6 text-primary-dark" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-primary-dark mb-4">AI Personality Mapping</h3>
            <p className="text-primary-dark/70 leading-relaxed text-base">
              Our neural network analyzes interests, style, and occasions to suggest gifts that resonate on a personal level.
            </p>
          </motion.div>

          {/* Card 2 */}
          <motion.div variants={item} className="bg-surface-white rounded-3xl p-10 md:p-12 hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(48,44,61,0.06)] transition-all duration-300">
            <div className="bg-neon h-12 w-12 rounded-full flex items-center justify-center mb-8">
              <Sparkles className="h-6 w-6 text-primary-dark" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-primary-dark mb-4">Curated Boutiques</h3>
            <p className="text-primary-dark/70 leading-relaxed text-base">
              We partner with independent artisans and premium brands to bring you unique finds you won&apos;t find on major marketplaces.
            </p>
          </motion.div>

          {/* Card 3 */}
          <motion.div variants={item} className="bg-surface-white rounded-3xl p-10 md:p-12 hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(48,44,61,0.06)] transition-all duration-300">
            <div className="bg-neon h-12 w-12 rounded-full flex items-center justify-center mb-8">
              <Box className="h-6 w-6 text-primary-dark" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-primary-dark mb-4">Premium Presentation</h3>
            <p className="text-primary-dark/70 leading-relaxed text-base">
              Every gift arrives in our signature eco-luxe packaging, making the unboxing experience just as special as the gift.
            </p>
          </motion.div>

          {/* Card 4 */}
          <motion.div variants={item} className="bg-surface-white rounded-3xl p-10 md:p-12 hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(48,44,61,0.06)] transition-all duration-300">
            <div className="bg-neon h-12 w-12 rounded-full flex items-center justify-center mb-8">
              <Clock className="h-6 w-6 text-primary-dark" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-primary-dark mb-4">Instant Gratification</h3>
            <p className="text-primary-dark/70 leading-relaxed text-base">
              Last minute? Use our Digital-First delivery to send an AR experience of their gift instantly while the physical one ships.
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
