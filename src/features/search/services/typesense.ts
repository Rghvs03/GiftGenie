import Typesense from 'typesense';
import { Client } from 'typesense/lib/Typesense';

const TYPESENSE_COLLECTION = process.env.TYPESENSE_PRODUCTS_COLLECTION || 'products';

function getEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not defined in environment variables`);
  }
  return value;
}

export function isTypesenseConfigured(): boolean {
  return Boolean(
    process.env.TYPESENSE_HOST &&
    process.env.TYPESENSE_API_KEY &&
    process.env.TYPESENSE_PORT,
  );
}

let cachedClient: Client | null = null;

export function getTypesenseClient(): Client {
  if (cachedClient) {
    return cachedClient;
  }

  const host = getEnv('TYPESENSE_HOST');
  const port = Number(getEnv('TYPESENSE_PORT'));
  const apiKey = getEnv('TYPESENSE_API_KEY');
  const protocol = process.env.TYPESENSE_PROTOCOL || 'http';

  cachedClient = new Typesense.Client({
    nodes: [{ host, port, protocol }],
    apiKey,
    connectionTimeoutSeconds: 5,
  });

  return cachedClient;
}

export function getTypesenseCollectionName(): string {
  return TYPESENSE_COLLECTION;
}
