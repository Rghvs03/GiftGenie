import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CheckoutClient } from "@/features/checkout/components/CheckoutClient";

export default function CheckoutPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-surface-white">
        <CheckoutClient />
      </main>
      <Footer />
    </>
  );
}
