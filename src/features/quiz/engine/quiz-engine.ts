// src/lib/quiz-engine.ts
// Intelligence Layer — Pure logic, zero UI coupling.
// Dynamically decides which questions to ask and when to stop.

export type QuizAnswers = {
  recipient?: string;
  occasion?: string;
  budget?: [number, number];
  style?: string;
  interest?: string;
  ageGroup?: string;
  dynamicTag?: string;
  [key: string]: any;
};

export type QuizOption = {
  label: string;
  emoji: string;
  value: string;
  description?: string;
};

export type QuizQuestion = {
  id: keyof QuizAnswers;
  title: string;
  subtitle: string;
  options: QuizOption[];
};

// ---------------------------------------------------------------------------
// Question Pool
// ---------------------------------------------------------------------------

const QUESTION_RECIPIENT: QuizQuestion = {
  id: "recipient",
  title: "Who is this gift for?",
  subtitle:
    "We'll curate recommendations tailored specifically to their personality.",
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

const QUESTION_OCCASION: QuizQuestion = {
  id: "occasion",
  title: "What's the occasion?",
  subtitle: "This helps us match the perfect mood and theme.",
  options: [
    { label: "Birthday", emoji: "🎂", value: "Birthday" },
    { label: "Anniversary", emoji: "💍", value: "Anniversary" },
    { label: "Wedding", emoji: "💒", value: "Wedding" },
    { label: "Graduation", emoji: "🎓", value: "Graduation" },
    { label: "Housewarming", emoji: "🏠", value: "Housewarming" },
    { label: "Valentine's", emoji: "❤️", value: "Valentine" },
    { label: "Festival", emoji: "🎊", value: "Diwali" },
    { label: "Just Because", emoji: "🌟", value: "Other" },
  ],
};

const QUESTION_BUDGET: QuizQuestion = {
  id: "budget",
  title: "What's your budget?",
  subtitle: "Don't worry, we'll find something magical regardless of the price tag.",
  options: [
    {
      label: "Under ₹500",
      emoji: "🪙",
      value: "0-500",
      description: "Thoughtful & Minimal",
    },
    {
      label: "₹500 – ₹1,500",
      emoji: "💵",
      value: "500-1500",
      description: "Crowd Favorites",
    },
    {
      label: "₹1,500 – ₹3,000",
      emoji: "💳",
      value: "1500-3000",
      description: "Premium Selection",
    },
    {
      label: "₹3,000+",
      emoji: "💎",
      value: "3000-50000",
      description: "The Ultra Luxe",
    },
  ],
};

const QUESTION_STYLE: QuizQuestion = {
  id: "style",
  title: "What vibe are you going for?",
  subtitle: "This helps us narrow down the perfect aesthetic.",
  options: [
    { label: "Classic & Elegant", emoji: "✨", value: "classic" },
    { label: "Fun & Quirky", emoji: "🎉", value: "quirky" },
    { label: "Practical & Useful", emoji: "🔧", value: "practical" },
    { label: "Luxury & Premium", emoji: "💎", value: "luxury" },
  ],
};

const QUESTION_INTEREST: QuizQuestion = {
  id: "interest",
  title: "Any specific interests?",
  subtitle: "Optional — skip if you'd like us to surprise them!",
  options: [
    { label: "Tech & Gadgets", emoji: "📱", value: "tech" },
    { label: "Home & Living", emoji: "🏡", value: "home" },
    { label: "Fashion", emoji: "👜", value: "fashion" },
    { label: "Books & Stationery", emoji: "📚", value: "books" },
    { label: "Food & Drinks", emoji: "🍫", value: "food" },
    { label: "Skip", emoji: "⏭️", value: "" },
  ],
};

const QUESTION_AGE_GROUP: QuizQuestion = {
  id: "ageGroup",
  title: "What age group?",
  subtitle: "Helps us pick something age-appropriate.",
  options: [
    { label: "Under 12", emoji: "🧒", value: "kids" },
    { label: "Teens (13–19)", emoji: "🎧", value: "teen" },
    { label: "Young Adult (20–35)", emoji: "🧑", value: "young-adult" },
    { label: "35+", emoji: "🧓", value: "mature" },
  ],
};

// Core questions — always asked first, in order.
const CORE_QUESTIONS: QuizQuestion[] = [
  QUESTION_RECIPIENT,
  QUESTION_OCCASION,
  QUESTION_BUDGET,
];

// Refinement pool — conditionally picked by the engine.
const REFINEMENT_QUESTIONS: QuizQuestion[] = [
  QUESTION_STYLE,
  QUESTION_INTEREST,
  QUESTION_AGE_GROUP,
];

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const CONFIDENCE_THRESHOLD = 70;
const MAX_QUESTIONS = 4;

// ---------------------------------------------------------------------------
// Confidence Scoring
// ---------------------------------------------------------------------------

const SIGNAL_WEIGHTS: Record<string, number> = {
  recipient: 25,
  occasion: 25,
  budget: 30,
  style: 10,
  interest: 10,
  ageGroup: 10,
};

const VAGUE_RECIPIENTS = new Set(["Anyone"]);
const VAGUE_OCCASIONS = new Set(["Other"]);

function computeRawConfidence(answers: QuizAnswers): number {
  let score = 0;

  if (answers.recipient) score += SIGNAL_WEIGHTS.recipient;
  if (answers.occasion) score += SIGNAL_WEIGHTS.occasion;
  if (answers.budget) score += SIGNAL_WEIGHTS.budget;
  if (answers.style) score += SIGNAL_WEIGHTS.style;
  if (answers.interest) score += SIGNAL_WEIGHTS.interest;
  if (answers.ageGroup) score += SIGNAL_WEIGHTS.ageGroup;

  return score;
}

function computeSpecificityPenalty(answers: QuizAnswers): number {
  let penalty = 0;

  if (answers.recipient && VAGUE_RECIPIENTS.has(answers.recipient)) {
    penalty += 10;
  }

  if (answers.occasion && VAGUE_OCCASIONS.has(answers.occasion)) {
    penalty += 10;
  }

  return penalty;
}

export function computeConfidence(answers: QuizAnswers): number {
  const raw = computeRawConfidence(answers);
  const penalty = computeSpecificityPenalty(answers);
  return Math.max(raw - penalty, 0);
}

// ---------------------------------------------------------------------------
// Question Selection
// ---------------------------------------------------------------------------

function isAnswered(answers: QuizAnswers, id: keyof QuizAnswers): boolean {
  const value = answers[id];

  if (value === undefined || value === null) return false;
  if (typeof value === "string" && value === "") return false;

  return true;
}

function isQuestionRelevant(
  question: QuizQuestion,
  answers: QuizAnswers,
): boolean {
  // Age group is only relevant for children or vague recipients
  if (question.id === "ageGroup") {
    return (
      answers.recipient === "Child" || answers.recipient === "Anyone"
    );
  }

  return true;
}

/**
 * Returns the next question to ask, or `null` if the quiz should end.
 * Exits when: confidence ≥ threshold, questionsAsked ≥ MAX, or pool is empty.
 */
export function getNextQuestion(
  answers: QuizAnswers,
  questionsAsked: number,
): QuizQuestion | null {
  // Hard cap — never exceed MAX_QUESTIONS
  if (questionsAsked >= MAX_QUESTIONS) {
    return null;
  }

  // Check if any core questions are still unanswered
  for (const q of CORE_QUESTIONS) {
    if (!isAnswered(answers, q.id)) {
      return q;
    }
  }

  // All core questions answered — check confidence
  const confidence = computeConfidence(answers);

  if (confidence >= CONFIDENCE_THRESHOLD) {
    return null; // Smart exit — we have enough signal
  }

  // Confidence not met — pick the best refinement question
  for (const q of REFINEMENT_QUESTIONS) {
    if (!isAnswered(answers, q.id) && isQuestionRelevant(q, answers)) {
      return q;
    }
  }

  // No more relevant questions available
  return null;
}

// ---------------------------------------------------------------------------
// Answer Helpers
// ---------------------------------------------------------------------------

/**
 * Parses a budget option value string like "500-1500" into a [min, max] tuple.
 */
export function parseBudgetValue(value: string): [number, number] {
  const parts = value.split("-").map(Number);
  return [parts[0] || 0, parts[1] || 50000];
}

/**
 * Converts accumulated quiz answers into params for searchVaultProducts().
 */
export function buildSearchParams(answers: QuizAnswers) {
  const tags: string[] = [];

  for (const [key, value] of Object.entries(answers)) {
    if (!["recipient", "occasion", "budget"].includes(key) && typeof value === "string" && value.trim() !== "") {
      tags.push(value);
    }
  }

  return {
    recipient: answers.recipient,
    occasion: answers.occasion,
    priceRange: answers.budget,
    tags: tags.length > 0 ? tags : undefined,
  };
}

// ---------------------------------------------------------------------------
// Progress Helpers
// ---------------------------------------------------------------------------

/**
 * Returns a 0–100 value representing quiz progress for the UI progress bar.
 * Blends question count progress with confidence score.
 */
export function getProgressPercent(
  answers: QuizAnswers,
  questionsAsked: number,
): number {
  const stepProgress = Math.min((questionsAsked / MAX_QUESTIONS) * 100, 100);
  const confidenceProgress = Math.min(
    (computeConfidence(answers) / CONFIDENCE_THRESHOLD) * 100,
    100,
  );

  // Weighted blend: 40% step-based, 60% confidence-based
  return Math.round(stepProgress * 0.4 + confidenceProgress * 0.6);
}
