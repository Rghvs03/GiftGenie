import { getTypesenseClient, getTypesenseCollectionName, isTypesenseConfigured } from '@/features/search/services/typesense';

export async function removeProductFromTypesense(productId: string): Promise<void> {
  if (!isTypesenseConfigured()) return;

  const client = getTypesenseClient();
  const collection = getTypesenseCollectionName();

  await client.collections(collection).documents(productId).delete();
}
