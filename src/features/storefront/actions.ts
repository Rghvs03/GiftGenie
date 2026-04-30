"use server";

import { getPaginatedProducts } from "@/server/services/mongo-service";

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

export async function searchProductsAction(query: string, page: number = 1) {
  try {
    const { searchProducts } = await import("@/features/search/services/searchProducts");
    const result = await searchProducts({
      query,
      page,
      limit: 12
    });
    return { success: true, data: result };
  } catch (error) {
    console.error("Error searching products:", error);
    return { success: false, error: "Search failed" };
  }
}
