import { StorefrontHero } from "@/components/storefront/StorefrontHero"
import { CategoryHub } from "@/components/storefront/CategoryHub"
import { ProductGrid } from "@/components/storefront/ProductGrid"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { ChatbotFAB } from "@/components/shared/ChatbotFAB"
import { getPaginatedProducts } from "@/lib/mongo-service"

export default async function DiscoverPage() {
  // Server-side fetch for initial products (SEO friendly & fast first paint)
  const { products, hasMore } = await getPaginatedProducts({ page: 1, limit: 9 });

  return (
    <>
      <Header />
      <main className="min-h-screen bg-surface">
        <StorefrontHero />
        <CategoryHub />
        
        {/* All Products Section with Pagination */}
        <ProductGrid 
          initialProducts={products} 
          initialHasMore={hasMore} 
        />
      </main>
      <Footer />
      <ChatbotFAB />
    </>
  )
}
