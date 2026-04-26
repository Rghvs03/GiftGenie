import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { HomeSectionsSkeleton } from "@/components/skeleton/HomeSectionsSkeleton";
import dynamic from "next/dynamic";

const HomeBelowFold = dynamic(
  () =>
    import("@/components/home/HomeBelowFold").then((mod) => mod.HomeBelowFold),
  { loading: () => <HomeSectionsSkeleton /> },
);

export default function Home() {
  return (
    <>
      <Header />
      <main className="min-h-screen">
        <HeroSection />
        <HomeBelowFold />
      </main>
      <Footer />
    </>
  );
}
