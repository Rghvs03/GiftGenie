"use server";

import { createGroq } from "@ai-sdk/groq";
import { generateObject } from "ai";
import { z } from "zod";
import { searchChatbotProducts } from "@/server/services/mongo-service";
import type { QuizAnswers, QuizQuestion } from "./quiz-engine";
import { parseBudgetValue } from "./quiz-engine";

const groq = createGroq({
  apiKey: process.env.GROQ_API_KEY || "",
});

const QUESTION_RECIPIENT: QuizQuestion = {
  id: "recipient",
  title: "Who is this gift for?",
  subtitle: "We'll curate recommendations tailored specifically to their personality.",
  options: [
    { label: "Mom", emoji: "👩", value: "Mom" },
    { label: "Dad", emoji: "👨", value: "Dad" },
    { label: "Partner", emoji: "💑", value: "Partner" },
    { label: "Friend", emoji: "🤝", value: "Friend" },
    { label: "Colleague", emoji: "💼", value: "Colleague" },
    { label: "Child", emoji: "👶", value: "Child" },
    { label: "Sibling", emoji: "👫", value: "Sibling" },
    { label: "Anyone", emoji: "🎁", value: "Anyone" },
  ],
};

const QUESTION_BUDGET: QuizQuestion = {
  id: "budget",
  title: "What's your budget?",
  subtitle: "Don't worry, we'll find something magical regardless of the price tag.",
  options: [
    { label: "Under ₹500", emoji: "🪙", value: "0-500", description: "Thoughtful & Minimal" },
    { label: "₹500 – ₹1,500", emoji: "💵", value: "500-1500", description: "Crowd Favorites" },
    { label: "₹1,500 – ₹3,000", emoji: "💳", value: "1500-3000", description: "Premium Selection" },
    { label: "₹3,000+", emoji: "💎", value: "3000-50000", description: "The Ultra Luxe" },
  ],
};

const CORE_QUESTIONS = [QUESTION_RECIPIENT, QUESTION_BUDGET];

export async function getDynamicNextQuestion(
  answers: QuizAnswers,
  questionsAsked: number
): Promise<{ nextQuestion: QuizQuestion | null; isDone: boolean }> {
  // 1. Hard cap
  if (questionsAsked >= 4) {
    return { nextQuestion: null, isDone: true };
  }

  // 2. Core Questions first (Recipient, Budget)
  if (!answers.recipient) {
    return { nextQuestion: QUESTION_RECIPIENT, isDone: false };
  }
  if (!answers.budget) {
    return { nextQuestion: QUESTION_BUDGET, isDone: false };
  }

  // 3. Silent Search
  const products = await searchChatbotProducts({
    recipient: answers.recipient,
    priceRange: answers.budget,
    occasion: answers.occasion,
  });

  // If we narrowed down to 8 or fewer products, STOP instantly.
  if (products.length <= 8) {
    return { nextQuestion: null, isDone: true };
  }

  // 4. Dynamic AI Question Generation
  // There are many products left. Let's provide the LLM with the product context so it can ask a relevant question.
  try {
    const productContext = products.slice(0, 15).map(p => `- ${p.name} (Category: ${p.category || 'Gift'})`).join("\n");
    
    const result = await generateObject({
      model: groq("llama-3.3-70b-versatile"),
      schema: z.object({
        id: z.string().describe("A unique 1-word identifier for this question, e.g., 'weekendVibe' or 'hobby'"),
        title: z.string(),
        subtitle: z.string(),
        options: z.array(
          z.object({
            label: z.string(),
            emoji: z.string(),
            value: z.string(), // A strong, single-word keyword to search for
            description: z.string().optional()
          })
        ).length(4)
      }),
      system: `You are a highly empathetic and perceptive Gift Concierge. 
We have too many products left. You must generate exactly ONE multiple-choice question (with exactly 4 options) that feels magical, deeply human, and highly empathetic. Speak directly to the user as if you are asking them about their loved one.
For example, "What's their perfect Sunday look like?" or "When they finally have a moment to themselves, what do they reach for?".

CRITICAL INSTRUCTION 1: The 'value' for each option MUST be a single, broad keyword (e.g., 'Tech', 'Coffee', 'Marvel', 'Home', 'Art', 'SelfCare') that corresponds to that choice AND will help filter the specific 'Remaining Products' provided in the prompt.
CRITICAL INSTRUCTION 2: The question itself must feel natural and focused on their personality, hobbies, or vibe—not just asking "Do they like X?".
CRITICAL INSTRUCTION 3: For the 'emoji' field, you MUST select exactly one emoji from this allowed list: [❤️, 🌟, 💎, ✨, 🎉, 🔧, 📱, 🏡, 👜, 📚, 🍫, 🎧, 🚀, 🎨, 🎮, ✈️, 🌿, ☕, 🎵, 🧸, 🍷, ⚽, 📸]. Do NOT use any other emojis!
Return ONLY the JSON structure.`,
      prompt: `Remaining Products Context:\n${productContext}\n\nCurrent Answers:\n${JSON.stringify(answers)}`,
    });

    return { nextQuestion: result.object as QuizQuestion, isDone: false };
  } catch (error) {
    console.error("AI dynamic question generation failed:", error);
    // Fallback if AI fails (e.g. DNS block, offline, rate limit)
    const isFourth = questionsAsked >= 3;
    
    if (isFourth) {
      return {
        nextQuestion: {
          id: `fallback_style`,
          title: "Just to be sure, what's their overall aesthetic?",
          subtitle: "One last magical touch before we reveal their gift.",
          options: [
            { label: "Minimalist & Clean", emoji: "✨", value: "Minimalist" },
            { label: "Bold & Colorful", emoji: "🎨", value: "Bold" },
            { label: "Classic & Timeless", emoji: "💎", value: "Classic" },
            { label: "Skip this", emoji: "⏭️", value: "" },
          ],
        },
        isDone: false
      };
    }

    return { 
      nextQuestion: {
        id: `fallback_hobby`,
        title: "What's their absolute favorite way to unwind?",
        subtitle: "This helps us match their unique vibe perfectly.",
        options: [
          { label: "Geeky & Pop Culture", emoji: "🎮", value: "Geeky" },
          { label: "Home Comforts", emoji: "🏡", value: "Home" },
          { label: "Practical & Useful", emoji: "🔧", value: "Practical" },
          { label: "Skip this", emoji: "⏭️", value: "" },
        ],
      }, 
      isDone: false 
    };
  }
}
