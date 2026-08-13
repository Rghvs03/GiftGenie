"use client";

import { motion } from "framer-motion";
import {
  Heart,
  Home,
  Sparkles,
  Briefcase,
  Baby,
  Cake,
  HeartHandshake,
  Gem,
  GraduationCap,
  Church,
  Lamp,
  PartyPopper,
  Stars,
  Coins,
  Banknote,
  CreditCard,
  Diamond,
  Crown,
  Wrench,
  Smartphone,
  BookOpen,
  Coffee,
  SkipForward,
  Headphones,
  User,
  UserRound,
  Gift,
  Users,
  HandMetal,
  Rocket,
  Palette,
  Gamepad2,
  Plane,
  Leaf,
  Music,
  Wine,
  Trophy,
  Camera,
  type LucideIcon,
} from "lucide-react";
import type { QuizQuestion } from "@/features/quiz/engine/quiz-engine";

// ——— Emoji → Premium Lucide Icon Mapping ———
// The quiz-engine stores emojis for data simplicity, but we render
// beautiful Lucide icons in the UI instead.

type IconEntry = { Icon: LucideIcon; color: string };

const EMOJI_TO_ICON: Record<string, IconEntry> = {
  // Recipient
  "👩": { Icon: Heart, color: "#EF4444" },
  "👨": { Icon: Home, color: "#6B7280" },
  "💑": { Icon: HeartHandshake, color: "#EF4444" },
  "🤝": { Icon: Sparkles, color: "#F59E0B" },
  "💼": { Icon: Briefcase, color: "#6B7280" },
  "👶": { Icon: Baby, color: "#EC4899" },
  "👫": { Icon: HandMetal, color: "#F97316" },
  "🎁": { Icon: Gift, color: "#0F0F0F" },
  // Occasion
  "🎂": { Icon: Cake, color: "#F59E0B" },
  "💍": { Icon: HeartHandshake, color: "#EF4444" },
  "💒": { Icon: Church, color: "#8B5CF6" },
  "🎓": { Icon: GraduationCap, color: "#3B82F6" },
  "🏠": { Icon: Lamp, color: "#F97316" },
  "❤️": { Icon: Heart, color: "#EF4444" },
  "🎊": { Icon: PartyPopper, color: "#EC4899" },
  "🌟": { Icon: Stars, color: "#F59E0B" },
  // Budget
  "🪙": { Icon: Coins, color: "#F59E0B" },
  "💵": { Icon: Banknote, color: "#22C55E" },
  "💳": { Icon: CreditCard, color: "#3B82F6" },
  "💎": { Icon: Diamond, color: "#8B5CF6" },
  // Style
  "✨": { Icon: Crown, color: "#F59E0B" },
  "🎉": { Icon: PartyPopper, color: "#EC4899" },
  "🔧": { Icon: Wrench, color: "#6B7280" },
  // Interest
  "📱": { Icon: Smartphone, color: "#3B82F6" },
  "🏡": { Icon: Home, color: "#F97316" },
  "👜": { Icon: Gem, color: "#EC4899" },
  "📚": { Icon: BookOpen, color: "#8B5CF6" },
  "🍫": { Icon: Coffee, color: "#F59E0B" },
  "⏭️": { Icon: SkipForward, color: "#22C55E" },
  // Age group
  "🧒": { Icon: Baby, color: "#EC4899" },
  "🎧": { Icon: Headphones, color: "#8B5CF6" },
  "🧑": { Icon: User, color: "#3B82F6" },
  "🧓": { Icon: UserRound, color: "#F59E0B" },
  // Dynamic extended
  "🚀": { Icon: Rocket, color: "#EF4444" },
  "🎨": { Icon: Palette, color: "#8B5CF6" },
  "🎮": { Icon: Gamepad2, color: "#3B82F6" },
  "✈️": { Icon: Plane, color: "#6B7280" },
  "🌿": { Icon: Leaf, color: "#22C55E" },
  "☕": { Icon: Coffee, color: "#F59E0B" },
  "🎵": { Icon: Music, color: "#EC4899" },
  "🧸": { Icon: Baby, color: "#F59E0B" },
  "🍷": { Icon: Wine, color: "#EF4444" },
  "⚽": { Icon: Trophy, color: "#F97316" },
  "📸": { Icon: Camera, color: "#6B7280" },
};

type QuizStepProps = {
  question: QuizQuestion;
  onSelect: (value: string) => void;
  stepNumber: number;
  progressPercent: number;
};

export function QuizStep({
  question,
  onSelect,
  stepNumber,
  progressPercent,
}: QuizStepProps) {
  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, x: 80 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -80 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-3xl mx-auto flex flex-col items-center px-4"
    >
      {/* Step indicator + progress */}
      <div className="w-full mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-primary-dark/50 uppercase tracking-widest font-sans">
            Question {stepNumber}
          </span>
          <span className="text-xs font-semibold text-primary-dark/50 font-sans">
            {Math.min(progressPercent, 100)}% matched
          </span>
        </div>
        <div className="w-full h-1.5 bg-primary-dark/15 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-primary-dark"
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(progressPercent, 100)}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Question Title */}
      <motion.h2
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.4 }}
        className="text-3xl md:text-5xl font-serif font-bold text-primary-dark text-center mb-3 leading-tight"
      >
        {question.title}
      </motion.h2>

      {/* Subtitle */}
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.4 }}
        className="text-sm md:text-base text-primary-dark/60 text-center mb-10 font-sans max-w-md"
      >
        {question.subtitle}
      </motion.p>

      {/* Options Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full">
        {question.options.map((option, i) => {
          const iconEntry = EMOJI_TO_ICON[option.emoji];

          return (
            <motion.button
              key={option.value || `skip-${i}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.05, duration: 0.35 }}
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onSelect(option.value)}
              className="group relative flex flex-col items-center gap-2.5 p-5 md:p-6 rounded-2xl bg-white cursor-pointer transition-all duration-200 hover:shadow-lg"
              style={{
                boxShadow: "0 1px 4px rgba(15,15,15,0.06)",
              }}
            >
              {/* Hover tonal overlay */}
              <div className="absolute inset-0 rounded-2xl bg-secondary-container/0 group-hover:bg-secondary-container/20 transition-colors duration-200" />

              {/* Premium Icon */}
              {iconEntry ? (
                <iconEntry.Icon
                  size={28}
                  strokeWidth={2}
                  style={{ color: iconEntry.color }}
                  className="relative z-10 transition-transform duration-200 group-hover:scale-110"
                />
              ) : (
                <span className="text-2xl relative z-10">{option.emoji}</span>
              )}

              {/* Label */}
              <span className="text-xs md:text-sm font-semibold text-primary-dark relative z-10 font-sans text-center leading-snug">
                {option.label}
              </span>

              {/* Description */}
              {option.description && (
                <span className="text-[10px] text-primary-dark/50 relative z-10 font-sans text-center -mt-1">
                  {option.description}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
