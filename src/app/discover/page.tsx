import { StorefrontHero } from "@/components/storefront/StorefrontHero"
import { CategoryHub } from "@/components/storefront/CategoryHub"
import { TrendingGrid } from "@/components/storefront/TrendingGrid"
import { AIPicks } from "@/components/storefront/AIPicks"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { ChatbotFAB } from "@/components/shared/ChatbotFAB"
import { DiscoverSearchPanel } from "@/components/search/DiscoverSearchPanel"

export default function DiscoverPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-white">
        <DiscoverSearchPanel />
        <StorefrontHero />
        <CategoryHub />
        <TrendingGrid />
        <AIPicks />
      </main>
      <Footer />
      <ChatbotFAB />
    </>
  )
}
