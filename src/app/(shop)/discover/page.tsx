import { StorefrontHero } from "@/features/storefront/components/StorefrontHero";
import { CategoryHub } from "@/features/storefront/components/CategoryHub";
import { ProductGrid } from "@/features/storefront/components/ProductGrid";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ChatbotFAB } from "@/features/chatbot/components/ChatbotFAB";
import { getPaginatedProducts } from "@/server/services/mongo-service";
import { searchProductsAction } from "@/features/storefront/actions";

export default async function DiscoverPage({ 
  searchParams 
}: { 
  searchParams: Promise<{ [key: string]: string | string[] | undefined }> 
}) {
  const resolvedSearchParams = await searchParams;
  const query = typeof resolvedSearchParams.q === 'string' ? resolvedSearchParams.q : undefined;
  const categoryParam = typeof resolvedSearchParams.category === 'string' ? resolvedSearchParams.category : undefined;
  
  let products = [];
  let hasMore = false;
  let totalResults = 0;

  if (query) {
    const result = await searchProductsAction(query);
    if (result.success && result.data) {
      // Map Typesense result format to UI format
      products = result.data.products.map((p: any) => ({
        ...p,
        description: "", // Description not returned in search summary usually
      }));
      hasMore = (result.data.page * result.data.limit) < result.data.total;
      totalResults = result.data.total;
    }
  } else {
    // If we have a category, map it to title case if needed, but mongo query takes exact strings usually
    // The CategoryHub passes things like 'birthday' or 'home-decor'. We need to pass the exact matching string.
    // e.g. "Home Decor", "Kids & Toys"
    let formattedCategory = categoryParam;
    if (categoryParam === "kids-toys") formattedCategory = "Kids & Toys";
    else if (categoryParam === "home-decor") formattedCategory = "Home Decor";
    else if (categoryParam) {
      formattedCategory = categoryParam.charAt(0).toUpperCase() + categoryParam.slice(1).replace('-', ' ');
    }

    const result = await getPaginatedProducts({
      page: 1,
      limit: 12,
      category: formattedCategory
    });
    products = result.products;
    hasMore = result.hasMore;
    totalResults = result.total;
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-white">
        <StorefrontHero />
        <CategoryHub />

        {/* All Products Section with Pagination */}
        <ProductGrid 
          initialProducts={products} 
          initialHasMore={hasMore} 
          totalResults={totalResults}
        />
      </main>
      <Footer />
      <ChatbotFAB />
    </>
  );
}
