"use client"

import { motion } from "framer-motion"
import Image from "next/image"

export function TestimonialsSection() {
  return (
    <section className="bg-lavender pb-32 px-6">
      <div className="mx-auto max-w-7xl">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
          className="bg-surface-white rounded-[2.5rem] p-12 md:p-20 shadow-[0_10px_40px_rgba(48,44,61,0.03)] relative overflow-hidden"
        >
          {/* Giant Decorative Quote */}
          <div className="absolute top-10 right-10 md:top-20 md:right-20 text-[200px] leading-none font-serif text-lavender-dim/50 select-none pointer-events-none">
            "
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 relative z-10">
            {/* Left Column */}
            <div className="md:col-span-5 flex flex-col justify-center">
              <h2 className="font-serif text-4xl md:text-5xl font-bold text-primary-dark mb-6">
                What the<br />Curators say.
              </h2>
              <p className="text-sm text-primary-dark/60 max-w-xs">
                Real stories from our community of thoughtful gifters.
              </p>
            </div>

            {/* Right Column (Quotes) */}
            <div className="md:col-span-7 space-y-16">
              
              {/* Quote 1 */}
              <div className="flex gap-6 items-start">
                <div className="shrink-0">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-4 border-lavender/30">
                    <Image 
                      src="/images/avatar_elena.png" 
                      alt="Elena R." 
                      width={64} 
                      height={64} 
                      className="object-cover w-full h-full"
                    />
                  </div>
                </div>
                <div className="pt-2">
                  <p className="font-serif italic text-xl md:text-2xl text-primary-dark mb-4 leading-relaxed">
                    "Finally, a service that understands style. I found the perfect housewarming gift in 2 minutes for a friend who is notoriously hard to shop for."
                  </p>
                  <p className="text-xs font-bold tracking-widest uppercase text-secondary">
                    — Elena R., Interior Designer
                  </p>
                </div>
              </div>

              {/* Quote 2 */}
              <div className="flex gap-6 items-start">
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-4 border-lavender/30">
                    <Image 
                      src="/images/avatar_marcus.png" 
                      alt="Marcus T." 
                      width={64} 
                      height={64} 
                      className="object-cover w-full h-full"
                    />
                  </div>
                </div>
                <div className="pt-2">
                  <p className="font-serif italic text-xl md:text-2xl text-primary-dark mb-4 leading-relaxed">
                    "The wrapping alone is worth it. It felt like I spent hours putting it together, but GiftGenie did all the heavy lifting."
                  </p>
                  <p className="text-xs font-bold tracking-widest uppercase text-secondary">
                    — Marcus T., Creative Director
                  </p>
                </div>
              </div>

            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
