import { tool } from "ai";
import { z } from "zod";
import { searchChatbotProducts } from "@/server/services/mongo-service";

export const searchGifts = tool({
  description:
    "Search for physical gift products in the GiftGenie database based on user requirements. Always prefer the closest in-catalog matches over returning nothing, and avoid hallucinating products.",
  inputSchema: z.object({
    description: z
      .string()
      .describe(
        "The main search query or keyword describing the physical item in detail.",
      )
      .optional(),
    recipient: z
      .string()
      .describe(
        "Who the gift is for (e.g. Mom, Dad, Brother, Wife, Colleague).",
      )
      .optional(),
    minPrice: z
      .union([z.number(), z.string()])
      .describe("Minimum price boundary, optional.")
      .optional(),
    maxPrice: z
      .union([z.number(), z.string()])
      .describe("Maximum price boundary, optional.")
      .optional(),
    occasion: z
      .string()
      .describe(
        "Category or Occasion of the gift (e.g. Birthday, Anniversary, Wedding).",
      )
      .optional(),
    vibes: z
      .array(z.string())
      .describe("Specific vibes or tags filtering the items (e.g., Luxury, Practical, Geeky)")
      .optional(),
  }),
  execute: async (args) => {
    try {
      let { description, minPrice, maxPrice, occasion, recipient, vibes } = args || {};
      
      const parsedMin = minPrice !== undefined && minPrice !== null ? Number(minPrice) : 0;
      const parsedMax = maxPrice !== undefined && maxPrice !== null ? Number(maxPrice) : 1000000;

      const priceRange: [number, number] | undefined = 
        (!isNaN(parsedMin) && !isNaN(parsedMax) && (minPrice !== undefined || maxPrice !== undefined)) 
          ? [parsedMin, parsedMax] 
          : undefined;

      // Fuzzy Map Synonyms
      if (recipient) {
        const r = recipient.toLowerCase();
        if (['brother', 'sister', 'bhai', 'behen'].includes(r)) recipient = 'Sibling';
        if (['wife', 'husband', 'girlfriend', 'boyfriend', 'spouse'].includes(r)) recipient = 'Partner';
        if (['mother', 'mommy', 'maa'].includes(r)) recipient = 'Mom';
        if (['father', 'daddy', 'papa'].includes(r)) recipient = 'Dad';
      }

      // In the real world, this would use a vector semantic search or Atlas Vector Search.
      // For now, we use the optimized searchChatbotProducts.
      const products = await searchChatbotProducts({
        description,
        priceRange,
        occasion,
        recipient,
        tags: vibes,
      });

      // We ONLY return the most critical fields to the LLM to save tokens, 
      // but we EXPLICITLY include aiJustification so the LLM knows why it was chosen.
      return products.map(p => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        price: p.price,
        description: p.description,
        images: p.images,
        reason: p.reason,
        aiJustification: (p as any).aiJustification || "A great premium gift option.",
      }));
    } catch (error) {
      console.error("Tool execution error:", error);
      return [];
    }
  },
});

export const sellerAdviceTool = tool({
  description:
    "Provide the seller with administrative or strategic advice on how to improve their store conversion rate.",
  inputSchema: z.object({
    topic: z
      .string()
      .describe(
        "The topic the seller needs help with, e.g. 'abandoned carts', 'store design', 'pricing'",
      ),
  }),
  execute: async ({ topic }) => {
    return {
      status: "success",
      advice: `Actionable advice regarding ${topic}: Consider evaluating your product descriptions and potentially implementing an exclusive discount offering to improve conversions in this area.`,
    };
  },
});
