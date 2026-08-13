import mongoose from "mongoose";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

import { connectDB } from "../server/db";
import Product from "@/server/models/Product";
import { MOCK_PRODUCTS } from "../mock";

async function verifySeed() {
  try {
    console.log("Connecting to DB...");
    await connectDB();

    const mockSlugs = MOCK_PRODUCTS.map((p: any) => p.slug);
    const totalPublished = await Product.countDocuments({
      published: true,
      stock: { $gt: 0 },
    });
    const matchedMockProducts = await Product.countDocuments({
      slug: { $in: mockSlugs },
    });

    const sample = await Product.findOne({
      slug: "personalized-name-mug-chocolate-birthday-box",
    })
      .select("name slug price category recipient occasion source")
      .lean();

    console.log(
      JSON.stringify(
        {
          totalPublished,
          matchedMockProducts,
          sample,
        },
        null,
        2,
      ),
    );
  } catch (error) {
    console.error("Verify seed error:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from DB.");
  }
}

verifySeed();
