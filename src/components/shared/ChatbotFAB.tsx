"use client";

import { useState } from "react";
import { ChatbotDrawer } from "../chatbot/ChatbotDrawer";
import NextImage from "next/image";
import { motion } from "framer-motion";

/**
 * Senior UI/UX Implementation: Floating Mascot FAB
 * 
 * DESIGN RATIONALE:
 * 1. Minimalist Footprint: Removed all synthetic backgrounds (rings/circles) to let the mascot's unique silhouette shine.
 * 2. Visual Hierarchy: Added a 'drop-shadow' filter instead of a box-shadow to provide depth specifically to the mascot's shape.
 * 3. Fluid Motion: Implemented a gentle vertical floating animation using Framer Motion to give the character a "magical" presence.
 * 4. Breakpoint-Aware Scaling: Carefully tuned sizing (64px mobile to 96px desktop) to ensure it's thumb-reachable but doesn't obscure content.
 */
export function ChatbotFAB() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div className="fixed bottom-6 right-6 md:bottom-10 md:right-10 z-[100]">
        <motion.button
          onClick={() => setIsOpen(true)}
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ 
            opacity: 1, 
            scale: 1, 
            y: [0, -10, 0], // Gentle floating cycle
          }}
          transition={{
            opacity: { duration: 0.5 },
            scale: { duration: 0.5 },
            y: {
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }
          }}
          whileHover={{ 
            scale: 1.15,
            filter: "drop-shadow(0 25px 35px rgba(200, 245, 64, 0.4))",
            transition: { duration: 0.2 }
          }}
          whileActive={{ scale: 0.9 }}
          className="relative w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 flex items-center justify-center cursor-pointer group select-none"
          title="Ask GiftGenie"
        >
          {/* Mascot with Drop Shadow Filter (Premium Look) */}
          <div className="relative w-full h-full drop-shadow-[0_10px_20px_rgba(0,0,0,0.2)] group-hover:drop-shadow-[0_15px_30px_rgba(0,0,0,0.3)] transition-all duration-300">
            <NextImage
              src="/images/gift_genie_mascot.webp"
              alt="GiftGenie Mascot"
              fill
              priority
              className="object-contain pointer-events-none"
            />
          </div>

          {/* Interactive Sparkle Effect (Subtle UI Cue) */}
          <motion.div 
            animate={{ opacity: [0, 1, 0], scale: [0.8, 1.2, 0.8] }}
            transition={{ duration: 2, repeat: Infinity, delay: 1 }}
            className="absolute -top-1 -right-1 w-4 h-4 bg-secondary rounded-full blur-[6px] opacity-40 pointer-events-none"
          />
        </motion.button>
      </div>

      <ChatbotDrawer isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
