import { generateText } from "ai";
import { groq } from "@ai-sdk/groq";
import { z } from "zod";
import { loadEnvConfig } from "@next/env";
import { RawScrapedProduct } from "./types";

loadEnvConfig(process.cwd());

export async function enrichProductData(rawProduct: RawScrapedProduct) {
  try {
    const prompt = `
      Analyze the following product from ${rawProduct.brand}:
      Name: ${rawProduct.name}
      Description: ${rawProduct.description}
      Price: $${rawProduct.price}
      Category: ${rawProduct.category}
      
      Generate a comprehensive gifting profile, extract key attributes, and write a persuasive AI justification explaining why this makes a great gift and for whom.
      
      You MUST respond with ONLY a raw, valid JSON object (no markdown, no backticks). The JSON object must strictly follow this structure:
      {
        "attributes": [
          { "key": "string", "value": "string" }
        ],
        "giftingProfile": {
          "occasions": ["Birthday", "Anniversary", "Wedding", "Housewarming", "Baby Shower", "Graduation", "Valentine", "Christmas", "Diwali", "Other"],
          "recipients": ["Mom", "Dad", "Partner", "Friend", "Colleague", "Child", "Grandparent", "Sibling", "Boss", "Anyone"],
          "vibes": ["string"],
          "practicalityScore": 0.5,
          "noveltyScore": 0.5
        },
        "aiJustification": "string"
      }
      
      Ensure practicalityScore and noveltyScore are numbers between 0 and 1.
      Select only applicable occasions and recipients from the allowed lists.
    `;

    const { text } = await generateText({
      model: groq("llama-3.3-70b-versatile"), 
      prompt: prompt,
    });

    let jsonString = text.trim();
    if (jsonString.startsWith("```json")) {
      jsonString = jsonString.replace(/^```json/, "").replace(/```$/, "").trim();
    }
    
    return JSON.parse(jsonString);
  } catch (error) {
    console.error(`Failed to enrich product ${rawProduct.name}:`, error);
    throw error;
  }
}
