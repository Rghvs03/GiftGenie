"use client";

import { ChatbotDrawer } from "./ChatbotDrawer";
import NextImage from "next/image";
import { motion } from "framer-motion";
import { useUiStore } from "@/store/uiStore";

export function ChatbotFAB() {
  const { isChatbotOpen, openChatbot, closeChatbot } = useUiStore();

  return (
    <>
      <div className="fixed bottom-6 right-6 md:bottom-10 md:right-10 z-[100]">
        <motion.button
          onClick={openChatbot}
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
              ease: "easeInOut",
            },
          }}
          whileHover={{
            scale: 1.15,
            filter: "drop-shadow(0 25px 35px rgba(200, 245, 64, 0.4))",
            transition: { duration: 0.2 },
          }}
          whileTap={{ scale: 0.9 }}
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

      <ChatbotDrawer isOpen={isChatbotOpen} onClose={closeChatbot} />
    </>
  );
}
