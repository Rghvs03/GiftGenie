import { tool } from "ai";
import { z } from "zod";
import { searchVaultProducts } from "@/server/services/mongo-service";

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
        "Who the gift is for, such as Mom, Dad, Partner, Friend, Colleague, Child, Grandparent, Sibling, Boss, or Anyone.",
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
        "Category or Occasion of the gift (e.g. Birthday, Anniversary, Decor).",
      )
      .optional(),
    tags: z
      .array(z.string())
      .describe("Specific tags filtering the items")
      .optional(),
  }),
  execute: async (args) => {
    try {
      const { description, minPrice, maxPrice, occasion, recipient, tags } = args || {};
      
      const parsedMin = minPrice !== undefined && minPrice !== null ? Number(minPrice) : 0;
      const parsedMax = maxPrice !== undefined && maxPrice !== null ? Number(maxPrice) : 1000000;

      const priceRange: [number, number] | undefined = 
        (!isNaN(parsedMin) && !isNaN(parsedMax) && (minPrice !== undefined || maxPrice !== undefined)) 
          ? [parsedMin, parsedMax] 
          : undefined;

      const products = await searchVaultProducts({
        description,
        priceRange,
        occasion,
        recipient,
        tags,
      });
      return products;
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
