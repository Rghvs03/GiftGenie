import { loadEnvConfig } from '@next/env';

loadEnvConfig(process.cwd());

import { getTypesenseClient, getTypesenseCollectionName } from '@/features/search/services/typesense';

async function createCollection() {
  const client = getTypesenseClient();
  const collectionName = getTypesenseCollectionName();

  const schema = {
    name: collectionName,
    fields: [
      { name: 'id', type: 'string' },
      { name: 'name', type: 'string' },
      { name: 'slug', type: 'string' },
      { name: 'description', type: 'string' },
      { name: 'category', type: 'string', facet: true },
      { name: 'tags', type: 'string[]', facet: true, optional: true },
      { name: 'occasion', type: 'string[]', facet: true, optional: true },
      { name: 'recipient', type: 'string[]', facet: true, optional: true },
      { name: 'searchKeywords', type: 'string[]', optional: true },
      { name: 'price', type: 'float' },
      { name: 'stock', type: 'int32' },
      { name: 'published', type: 'bool' },
      { name: 'featured', type: 'bool', optional: true },
      { name: 'rating', type: 'float', optional: true },
      { name: 'reviewCount', type: 'int32', optional: true },
      { name: 'images', type: 'string[]', optional: true },
      { name: 'createdAt', type: 'int64', optional: true },
    ],
    default_sorting_field: 'rating',
  };

  try {
    await client.collections(collectionName).retrieve();
    console.log(`Collection \"${collectionName}\" already exists.`);
  } catch {
    await client.collections().create(schema as never);
    console.log(`Collection \"${collectionName}\" created successfully.`);
  }
}

createCollection().catch((error) => {
  console.error('Failed to create Typesense collection:', error);
  process.exitCode = 1;
});
