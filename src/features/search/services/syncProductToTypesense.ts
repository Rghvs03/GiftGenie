import { getTypesenseClient, getTypesenseCollectionName, isTypesenseConfigured } from '@/features/search/services/typesense';
import type { IProduct } from '@/server/models/Product';
import { mapProductToTypesenseDoc } from './mapProductToTypesenseDoc';

export async function syncProductToTypesense(product: IProduct): Promise<void> {
  if (!isTypesenseConfigured()) return;

  const client = getTypesenseClient();
  const collection = getTypesenseCollectionName();
  const document = mapProductToTypesenseDoc(product);

  await client.collections(collection).documents().upsert(document);
}
