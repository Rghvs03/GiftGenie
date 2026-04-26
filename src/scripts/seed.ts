import mongoose from "mongoose";
import { loadEnvConfig } from "@next/env";

// Load environment variables before importing lib/db
loadEnvConfig(process.cwd());

import { connectDB } from "../lib/db";
import Product from "../models/Product";
import Shop from "../models/Shop";
import { MOCK_PRODUCTS } from "../mock";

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

async function seedShop() {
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
  } else {
    console.log("Shop already exists");
  }
}

async function runSeed() {
  try {
    console.log("Connecting to DB...");
    await connectDB();
    console.log("Connected.");

    await seedShop();

    const mockSlugs = MOCK_PRODUCTS.map((p: any) => p.slug);

    console.log("Clearing existing products by mock slugs...");
    await Product.deleteMany({ slug: { $in: mockSlugs } });

    console.log("Seeding products...");
    const productsToInsert = MOCK_PRODUCTS.map((p: any) => ({
      ...p,
      tags: Array.isArray(p.tags)
        ? p.tags.map((tag: string) => tag.toLowerCase())
        : [],
      occasion: normalizeOccasions(p.occasion),
      recipient: normalizeRecipients(p.recipient),
      createdAt: p.createdAt ? new Date(p.createdAt) : new Date(),
      updatedAt: p.updatedAt ? new Date(p.updatedAt) : new Date(),
    }));

    await Product.insertMany(productsToInsert);
    console.log(`Seeded ${productsToInsert.length} products successfully.`);

    const smokeResults = await Product.find({
      published: true,
      stock: { $gt: 0 },
      tags: { $in: ["birthday"] },
    })
      .sort({ featured: -1, rating: -1, createdAt: -1 })
      .limit(3)
      .select("name price slug tags")
      .lean();

    console.log("Chatbot DB smoke test (birthday):");
    console.log(JSON.stringify(smokeResults, null, 2));

    console.log("Done!");
  } catch (err) {
    console.error("Seed error:", err);

    const e = err as { name?: string; message?: string };
    if (e?.name === "MongooseServerSelectionError") {
      console.error(
        "MongoDB connectivity hint: check Atlas IP Access List, cluster status, and local VPN/firewall. This error is often transient if Atlas is electing a primary.",
      );
    }
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from DB.");
  }
}

runSeed();
