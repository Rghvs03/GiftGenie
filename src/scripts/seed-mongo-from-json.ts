import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import Product from "../server/models/Product";
import { connectDB } from "../server/db";

async function main() {
  await connectDB();
  const dbPath = path.join(process.cwd(), "src", "data", "ProductsDB.json");
  const data = JSON.parse(fs.readFileSync(dbPath, "utf-8"));

  console.log(`Found ${data.length} products in ProductsDB.json`);

  let count = 0;
  for (const item of data) {
    const existing = await Product.findOne({ slug: item.slug });
    if (!existing) {
      // Create new
      await Product.create(item);
      count++;
    } else {
      // Update existing
      await Product.updateOne({ slug: item.slug }, item);
      count++;
    }
  }

  console.log(`Successfully synced ${count} products to MongoDB!`);
  process.exit(0);
}

main().catch(console.error);
