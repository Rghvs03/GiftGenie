import { ShopOwnersComingSoon } from "@/features/shop-owners/components/ShopOwnersComingSoon";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "For Shop Owners | GiftGenie",
  description: "Empower your boutique with GiftGenie's AI-driven merchant platform. Coming soon.",
};

export default function ShopOwnersPage() {
  return (
    <>
      <Header />
      <main>
        <ShopOwnersComingSoon />
      </main>
      <Footer />
    </>
  );
}
