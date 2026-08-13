// src/app/api/quiz/recommend/route.ts
// Stateless POST endpoint — receives quiz answers, returns ranked products.
// No LLM needed: structured quiz answers map directly to MongoDB query params.

import { NextResponse } from "next/server";
import { searchChatbotProducts } from "@/server/services/mongo-service";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      recipient,
      occasion,
      priceRange,
      tags,
    }: {
      recipient?: string;
      occasion?: string;
      priceRange?: [number, number];
      tags?: string[];
    } = body;

    // At minimum we need *something* to search on
    if (!recipient && !occasion && !priceRange && (!tags || tags.length === 0)) {
      return NextResponse.json(
        { error: "Insufficient search criteria" },
        { status: 400 },
      );
    }

    const products = await searchChatbotProducts({
      recipient,
      occasion,
      priceRange,
      tags,
    });

    // Cap at 5 results for the quiz UI
    const topPicks = products.slice(0, 5);

    return NextResponse.json({ products: topPicks });
  } catch (error) {
    console.error("[Quiz Recommend] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch recommendations" },
      { status: 500 },
    );
  }
}
