import mongoose from "mongoose";
import { loadEnvConfig } from "@next/env";

// Load environment variables immediately
loadEnvConfig(process.cwd());

const ALLOWED_OCCASIONS = new Set([
  "Birthday",
  "Anniversary",
  "Wedding",
  "Housewarming",
  "Baby Shower",
  "Graduation",
  "Valentine",
  "Christmas",
  "Diwali",
  "Other",
]);

const ALLOWED_RECIPIENTS = new Set([
  "Mom",
  "Dad",
  "Partner",
  "Friend",
  "Colleague",
  "Child",
  "Grandparent",
  "Sibling",
  "Boss",
  "Anyone",
]);

function normalizeOccasions(occasion: unknown): string[] {
  if (!Array.isArray(occasion)) return ["Other"];
  const normalized = occasion.map((value: any) =>
    ALLOWED_OCCASIONS.has(value) ? value : "Other",
  );
  return normalized.length > 0 ? normalized : ["Other"];
}

function normalizeRecipients(recipient: unknown): string[] {
  if (!Array.isArray(recipient)) return ["Anyone"];
  const normalized = recipient.map((value: any) => {
    if (value === "Brother" || value === "Sister") return "Sibling";
    return ALLOWED_RECIPIENTS.has(value) ? value : "Anyone";
  });
  return normalized.length > 0 ? normalized : ["Anyone"];
}

async function runSeed() {
  try {
    // Dynamic imports to ensure ENV is loaded first
    const { connectDB } = await import("@/server/db");
    const Product = (await import("@/server/models/Product")).default;
    const Shop = (await import("@/server/models/Shop")).default;
    const { generateSearchKeywords } = await import("@/features/search/services/searchKeywords");
    const { MOCK_PRODUCTS } = await import("../mock");

    console.log("Connecting to DB...");
    await connectDB();
    console.log("Connected.");

    // Seed Shop
    const existingShop = await Shop.findOne();
    if (!existingShop) {
      await Shop.create({
        name: "GiftGenie Store",
        contactEmail: "store@giftgenie.com",
        catalogPublished: true,
        ownerId: null,
        slug: "giftgenie-store",
      });
      console.log("Shop seeded: GiftGenie Store");
    }

    const mockSlugs = MOCK_PRODUCTS.map((p: any) => p.slug);

    console.log("Clearing existing products by mock slugs...");
    await Product.deleteMany({ slug: { $in: mockSlugs } });

    console.log("Seeding 500 products...");
    const productsToInsert = MOCK_PRODUCTS.map((p: any) => {
      const tags = Array.isArray(p.tags)
        ? p.tags.map((tag: string) => tag.toLowerCase())
        : [];
      const occasion = normalizeOccasions(p.occasion);
      const recipient = normalizeRecipients(p.recipient);

      return {
        ...p,
        tags,
        occasion,
        recipient,
        searchKeywords: generateSearchKeywords({
          name: p.name,
          category: p.category as any,
          tags,
          occasion,
          recipient,
        }),
        createdAt: p.createdAt ? new Date(p.createdAt) : new Date(),
        updatedAt: p.updatedAt ? new Date(p.updatedAt) : new Date(),
      };
    });

    await Product.insertMany(productsToInsert);
    console.log(`Seeded ${productsToInsert.length} products successfully.`);

    console.log("Done!");
  } catch (err) {
    console.error("Seed error:", err);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from DB.");
  }
}

runSeed();
