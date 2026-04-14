import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { HeroSection } from "@/components/home/HeroSection"
import { WhyGiftGenie } from "@/components/home/WhyGiftGenie"
import { ProcessSection } from "@/components/home/ProcessSection"
import { TestimonialsSection } from "@/components/home/TestimonialsSection"

export default function Home() {
  return (
    <>
      <Header />
      <main className="min-h-screen">
        <HeroSection />
        <WhyGiftGenie />
        <ProcessSection />
        <TestimonialsSection />
      </main>
      <Footer />
    </>
  )
}
