"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const LOADING_MESSAGES = [
  "Matching your preferences...",
  "Scanning our curated vault...",
  "Analyzing the perfect picks...",
  "Almost there...",
];

export function QuizLoading() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center justify-center gap-8 px-4"
    >
      {/* Pulsing orb */}
      <div className="relative w-32 h-32 flex items-center justify-center">
        {/* Outer glow ring */}
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(199,243,62,0.3) 0%, transparent 70%)",
          }}
          animate={{ scale: [1, 1.3, 1], opacity: [0.6, 0.2, 0.6] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        />
        {/* Middle ring */}
        <motion.div
          className="absolute w-24 h-24 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(199,243,62,0.5) 0%, transparent 70%)",
          }}
          animate={{ scale: [1, 1.15, 1], opacity: [0.8, 0.4, 0.8] }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.3,
          }}
        />
        {/* Core */}
        <motion.div
          className="w-16 h-16 rounded-full flex items-center justify-center z-10"
          style={{ backgroundColor: "#C7F33E" }}
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <span className="text-3xl">🎁</span>
        </motion.div>

        {/* Floating sparkles */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: "#C7F33E" }}
            initial={{
              x: 0,
              y: 0,
              opacity: 0,
            }}
            animate={{
              x: [0, Math.cos((i * Math.PI) / 3) * 60],
              y: [0, Math.sin((i * Math.PI) / 3) * 60],
              opacity: [0, 1, 0],
              scale: [0.5, 1, 0],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              delay: i * 0.4,
              ease: "easeOut",
            }}
          />
        ))}
      </div>

      {/* Title */}
      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-2xl md:text-3xl font-serif font-bold text-primary-dark text-center"
      >
        GiftGenie is finding the perfect gifts...
      </motion.h2>

      {/* Cycling messages */}
      <div className="h-6 relative overflow-hidden">
        <motion.p
          key={messageIndex}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.3 }}
          className="text-sm md:text-base text-primary-dark/50 font-sans text-center"
        >
          {LOADING_MESSAGES[messageIndex]}
        </motion.p>
      </div>
    </motion.div>
  );
}
