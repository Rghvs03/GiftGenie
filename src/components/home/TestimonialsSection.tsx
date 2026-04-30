"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Star, Quote } from "lucide-react";

export function TestimonialsSection() {
  const testimonials = [
    {
      name: "Kiara D.",
      avatar: "/images/tunde.png",
      text: "GiftGenie was a breath of fresh air. Finding the right gift usually takes weeks, but their AI curated it instantly. I stayed within my budget and didn't want to leave. Great value for money!",
      bgClass: "bg-lavender border border-primary-dark/5",
      transforms: "md:-rotate-3 md:-translate-y-4 lg:-rotate-6 hover:scale-[1.03] hover:-translate-y-1",
      zIndex: "z-0 relative hover:z-20",
    },
    {
      name: "Navya S.",
      avatar: "/images/chinelo.png",
      text: "From browsing to checkout, everything was smooth. The packaging was so cute and had this modern vibe. I even hosted a small hangout and gave out these gifts! Will definitely use again.",
      bgClass: "bg-surface-white border border-primary-dark/10 shadow-xl",
      transforms: "md:scale-105 hover:scale-[1.08] hover:-translate-y-1",
      zIndex: "z-10 relative hover:z-30",
    },
    {
      name: "Ayaan K.",
      avatar: "/images/idris.png",
      text: "I needed a quick anniversary pick and GiftGenie delivered. The selection was vast, the recommendations were spot-on, and the wrapping was super premium. 10/10 experience.",
      bgClass: "bg-neon/15 border border-primary-dark/5",
      transforms: "md:rotate-3 md:translate-y-4 lg:rotate-6 hover:scale-[1.03] hover:-translate-y-1",
      zIndex: "z-0 relative hover:z-20",
    }
  ];

  return (
    <section className="bg-surface-white py-24 md:py-32 px-6 overflow-hidden">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center md:items-start text-center md:text-left mb-16 md:mb-24"
        >
          <div className="inline-flex items-center gap-2 bg-primary-dark text-neon px-4 py-2 rounded-full text-xs font-bold tracking-widest uppercase mb-8 shadow-md">
            <Star className="w-4 h-4 fill-neon" />
            The GiftGenie Effect
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-primary-dark tracking-tight leading-[1.1]">
            Perfect gifts. Zero stress. <br className="hidden md:block"/> Unforgettable memories.
          </h2>
        </motion.div>

        {/* Cards Desktop/Mobile Layout */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-10 md:gap-4 lg:gap-8">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -50px 0px" }}
              transition={{ duration: 0.4, delay: i * 0.1, ease: "easeOut" }}
              className={`w-full max-w-[340px] ${t.zIndex}`}
            >
              <div 
                className={`w-full h-full rounded-[2rem] p-8 md:p-10 ${t.bgClass} ${t.transforms} transition-transform duration-300 ease-out cursor-default group transform-gpu`}
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-surface-white shrink-0 shadow-sm bg-primary-dark/5">
                    <Image src={t.avatar} alt={t.name} width={48} height={48} loading="lazy" className="object-cover w-full h-full" />
                  </div>
                  <h3 className="font-bold text-sm text-primary-dark font-sans">{t.name}</h3>
                </div>
                
                <p className="text-primary-dark/80 text-[15px] leading-relaxed font-medium">
                  {t.text}
                </p>
                
                <div className="flex justify-end mt-8">
                  <Quote className="w-8 h-8 text-primary-dark/10 fill-primary-dark/10 group-hover:text-neon group-hover:fill-neon transition-colors duration-300" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
