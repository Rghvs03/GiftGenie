"use server";

import { getPaginatedProducts } from "@/lib/mongo-service";

export async function fetchProductsAction(params: {
  page?: number;
  limit?: number;
  category?: string;
  sortBy?: 'featured' | 'newest' | 'price-low' | 'price-high' | 'rating';
}) {
  try {
    const result = await getPaginatedProducts(params);
    return { success: true, data: result };
  } catch (error) {
    console.error("Error fetching products:", error);
    return { success: false, error: "Failed to fetch products" };
  }
}
