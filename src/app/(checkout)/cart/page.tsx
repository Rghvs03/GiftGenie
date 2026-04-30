import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartClient } from "@/features/cart/components/CartClient";

export default function CartPage() {
  return (
    <>
      <Header />
      <main className="pt-32 pb-24 px-6 md:px-12 max-w-7xl mx-auto min-h-screen bg-surface">
        <div className="mb-12">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-4 text-primary-dark font-serif">
            Your Selection
          </h1>
          <p className="text-primary-dark/60 font-medium font-sans">
            Carefully curated treasures ready for checkout.
          </p>
        </div>
        
        <CartClient />
      </main>
      <Footer />
    </>
  );
}
