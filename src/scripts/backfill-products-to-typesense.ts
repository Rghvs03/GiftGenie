import mongoose from 'mongoose';
import { loadEnvConfig } from '@next/env';

loadEnvConfig(process.cwd());

import { connectDB } from '@/server/db';
import Product from '@/server/models/Product';
import { getTypesenseClient, getTypesenseCollectionName } from '@/features/search/services/typesense';
import { mapProductToTypesenseDoc } from '@/features/search/services/mapProductToTypesenseDoc';

async function backfillProducts() {
  await connectDB();

  const client = getTypesenseClient();
  const collectionName = getTypesenseCollectionName();

  const products = await Product.find({}).exec();
  if (!products.length) {
    console.log('No products found for backfill.');
    return;
  }

  let processed = 0;
  for (const product of products) {
    const document = mapProductToTypesenseDoc(product);
    await client.collections(collectionName).documents().upsert(document);
    processed += 1;
  }

  console.log(`Backfill completed: ${processed} products indexed.`);
}

backfillProducts()
  .catch((error) => {
    console.error('Backfill failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
