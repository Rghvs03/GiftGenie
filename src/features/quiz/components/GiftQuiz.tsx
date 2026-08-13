"use client";

import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import {
  type QuizAnswers,
  type QuizQuestion,
  parseBudgetValue,
  buildSearchParams,
  getProgressPercent,
} from "@/features/quiz/engine/quiz-engine";
import { getDynamicNextQuestion } from "@/features/quiz/engine/quiz-actions";
import { QuizStep } from "./QuizStep";
import { QuizLoading } from "./QuizLoading";
import { QuizResults } from "./QuizResults";

type Phase = "quiz" | "loading" | "results" | "error";

type Product = {
  id: string;
  name: string;
  price: number;
  description: string;
  images: string[];
  slug: string;
  tags: string[];
  reason?: string;
};

type GiftQuizProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function GiftQuiz({ isOpen, onClose }: GiftQuizProps) {
  const [phase, setPhase] = useState<Phase>("quiz");
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [questionsAsked, setQuestionsAsked] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<QuizQuestion | null>(
    null,
  );
  const [products, setProducts] = useState<Product[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Initialize first question when quiz opens
  useEffect(() => {
    if (isOpen) {
      getDynamicNextQuestion({}, 0).then((res) => {
        setCurrentQuestion(res.nextQuestion);
      });
    }
  }, [isOpen]);

  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const fetchRecommendations = useCallback(async (quizAnswers: QuizAnswers) => {
    setPhase("loading");

    try {
      const params = buildSearchParams(quizAnswers);

      const response = await fetch("/api/quiz/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      setProducts(data.products || []);
      setPhase("results");
    } catch (err) {
      console.error("[GiftQuiz] Fetch error:", err);
      setProducts([]);
      setPhase("error");
    }
  }, []);

  const handleSelect = useCallback(
    async (value: string) => {
      if (!currentQuestion || isGenerating) return;

      // Build updated answers
      const updatedAnswers = { ...answers };
      const qId = currentQuestion.id;

      if (qId === "budget") {
        updatedAnswers.budget = parseBudgetValue(value);
      } else if (value === "") {
        // Skip — don't set a value (e.g., skip interest)
      } else {
        (updatedAnswers as Record<string, unknown>)[qId] = value;
      }

      const newQuestionsAsked = questionsAsked + 1;

      setAnswers(updatedAnswers);
      setQuestionsAsked(newQuestionsAsked);
      setIsGenerating(true);

      try {
        // Ask the AI engine what's next
        const res = await getDynamicNextQuestion(updatedAnswers, newQuestionsAsked);

        if (res.isDone || res.nextQuestion === null) {
          // Engine says we're done — go fetch products
          fetchRecommendations(updatedAnswers);
        } else {
          setCurrentQuestion(res.nextQuestion);
        }
      } catch (err) {
        console.error("Failed to generate next question:", err);
        fetchRecommendations(updatedAnswers);
      } finally {
        setIsGenerating(false);
      }
    },
    [answers, currentQuestion, questionsAsked, fetchRecommendations, isGenerating],
  );

  const handleRetry = useCallback(() => {
    setPhase("quiz");
    setAnswers({});
    setQuestionsAsked(0);
    setProducts([]);
    getDynamicNextQuestion({}, 0).then((res) => {
      setCurrentQuestion(res.nextQuestion);
    });
  }, []);

  const handleClose = useCallback(() => {
    // Reset state and close
    setPhase("quiz");
    setAnswers({});
    setQuestionsAsked(0);
    setProducts([]);
    setCurrentQuestion(null);
    onClose();
  }, [onClose]);

  if (!isOpen) return null;

  const progress = getProgressPercent(answers, questionsAsked);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{
            backgroundColor: phase === "quiz" ? "#c8f540" : "var(--color-surface)",
          }}
        >
          {/* Backdrop click-to-close (transparent over the bg) */}
          <div
            className="absolute inset-0"
            onClick={handleClose}
          />

          {/* Close button */}
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            onClick={handleClose}
            className="absolute top-6 right-6 z-[60] w-10 h-10 rounded-full bg-white flex items-center justify-center cursor-pointer transition-shadow hover:shadow-lg"
            style={{ boxShadow: "0 1px 4px rgba(15,15,15,0.1)" }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <X size={18} className="text-primary-dark" />
          </motion.button>

          {/* Content */}
          <div className="relative z-[55] w-full h-full flex items-center justify-center overflow-hidden">
            <AnimatePresence mode="wait">
              {phase === "quiz" && isGenerating && (
                <div className="flex flex-col items-center gap-4 text-center">
                  <div className="w-12 h-12 border-4 border-primary-dark/20 border-t-primary-dark rounded-full animate-spin" />
                  <p className="text-primary-dark font-sans font-medium text-sm animate-pulse">
                    The Genie is thinking...
                  </p>
                </div>
              )}

              {phase === "quiz" && currentQuestion && !isGenerating && (
                <QuizStep
                  key={`step-${currentQuestion.id}`}
                  question={currentQuestion}
                  onSelect={handleSelect}
                  stepNumber={questionsAsked + 1}
                  progressPercent={progress}
                />
              )}

              {phase === "loading" && <QuizLoading key="loading" />}

              {phase === "results" && (
                <QuizResults
                  key="results"
                  products={products}
                  onRetry={handleRetry}
                  onClose={handleClose}
                />
              )}

              {phase === "error" && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-6 text-center px-4"
                >
                  <span className="text-5xl">😔</span>
                  <h2 className="text-2xl font-serif font-bold text-primary-dark">
                    Something went wrong
                  </h2>
                  <p className="text-sm text-primary-dark/60 font-sans max-w-sm">
                    We couldn&apos;t fetch recommendations right now. Please try
                    again.
                  </p>
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={handleRetry}
                    className="px-6 py-3 rounded-full bg-primary-dark text-white font-semibold text-sm font-sans cursor-pointer"
                  >
                    Try Again
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
