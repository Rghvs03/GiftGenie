"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Gift } from "lucide-react";
import { GiftQuiz } from "@/features/quiz/components/GiftQuiz";

export function StorefrontHero() {
  const [quizOpen, setQuizOpen] = useState(false);

  return (
    <>
      <section className="w-full h-screen bg-secondary-container py-24 px-6 md:px-12 relative overflow-hidden min-h-[60vh] flex items-center">
        {/* Decorative Elements */}
        <motion.div
          initial={{ opacity: 0, rotate: 0 }}
          whileInView={{ opacity: 0.15, rotate: 15 }}
          transition={{ duration: 1 }}
          viewport={{ once: true }}
          className="absolute top-10 right-10 md:right-32 text-primary-dark select-none pointer-events-none"
        >
          <Gift size={140} strokeWidth={1} />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.5, rotate: 0 }}
          whileInView={{ opacity: 0.1, scale: 1.2, rotate: -15 }}
          transition={{ duration: 1.2, delay: 0.2 }}
          viewport={{ once: true }}
          className="absolute -bottom-10 left-10 md:left-20 text-primary-dark select-none pointer-events-none"
        >
          <Gift size={200} strokeWidth={1} />
        </motion.div>

        <div className="max-w-4xl mx-auto flex flex-col items-center text-center relative z-10 mt-16 md:mt-24">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: true }}
            className="text-4xl md:text-6xl lg:text-7xl font-serif font-bold text-primary-dark tracking-tight mb-8 leading-[1.1] flex items-center justify-center gap-3 md:gap-5 flex-wrap"
          >
            Find the Perfect Gift
            <Gift
              className="w-12 h-12 md:w-16 md:h-16 lg:w-20 lg:h-20 text-secondary shrink-0"
              strokeWidth={2.5}
            />
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            viewport={{ once: true }}
            className="max-w-2xl text-lg md:text-xl text-primary-dark/70 mb-12 font-sans leading-relaxed"
          >
            Experience AI-powered curation that turns thoughtful gestures into
            unforgettable memories. Our Digital Curator understands exactly what
            they&apos;ll love.
          </motion.p>

          <motion.button
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ duration: 0.2 }}
            viewport={{ once: true }}
            onClick={() => setQuizOpen(true)}
            className="bg-primary-dark text-white px-6 py-3.5 md:px-10 md:py-5 rounded-full font-bold text-sm md:text-lg whitespace-nowrap shadow-xl flex items-center justify-center gap-2 md:gap-3 group overflow-hidden relative cursor-pointer"
          >
            <Sparkles className="w-5 h-5 text-secondary-container group-hover:animate-pulse relative z-10" />
            <span className="relative z-10">Get Started with AI</span>
          </motion.button>
        </div>
      </section>

      {/* Quiz Overlay */}
      <GiftQuiz isOpen={quizOpen} onClose={() => setQuizOpen(false)} />
    </>
  );
}
