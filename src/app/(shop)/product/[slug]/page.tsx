import { notFound } from "next/navigation";
import Image from "next/image";
import { getProductBySlug, getRelatedProducts } from "@/server/services/mongo-service";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/shared/ProductCard";
import { ProductActions } from "@/features/storefront/components/ProductActions";
import { Star, StarHalf } from "lucide-react";
import Link from "next/link";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(product.category, product.id, 3);

  // Helper to render stars
  const renderStars = (rating: number = 5) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<Star key={i} className="w-5 h-5 fill-secondary text-secondary" />);
      } else if (i === fullStars && hasHalfStar) {
        stars.push(<StarHalf key={i} className="w-5 h-5 fill-secondary text-secondary" />);
      } else {
        stars.push(<Star key={i} className="w-5 h-5 text-secondary/30" />);
      }
    }
    return stars;
  };

  return (
    <>
      <Header />
      
      {/* 
        Using the "No-Line" Premium Design System
        Background: Light lavender/surface 
      */}
      <main className="pt-32 pb-24 px-6 md:px-12 max-w-7xl mx-auto min-h-screen bg-surface">
        
        {/* Product Detail Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-32 items-start">
          
          {/* Left: Product Image (50%) */}
          <div className="lg:col-span-6 sticky top-32">
            <div className="bg-surface-white rounded-[2rem] overflow-hidden relative w-full aspect-square lg:aspect-auto lg:h-[calc(100vh-12rem)] max-h-[700px] flex items-center justify-center p-8 group shadow-sm border border-primary-dark/5">
              
              {/* AR Badge */}
              <div className="absolute top-6 left-6 md:top-8 md:left-8 z-10 bg-secondary/10 backdrop-blur-md border border-secondary/20 text-secondary-dark px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2">
                <span>✨ AR Ready</span>
              </div>
              
              <img 
                src={product.images[0] || "/images/placeholder.png"}
                alt={product.name}
                className="max-w-full max-h-full w-auto h-auto rounded-3xl mix-blend-multiply group-hover:scale-105 transition-transform duration-700 ease-out shadow-sm"
              />

              {/* Thumbnails / Perspective selection */}
              <div className="absolute bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 flex gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-primary-dark transition-all"></div>
                {product.images.length > 1 && (
                  <div className="w-2.5 h-2.5 rounded-full bg-primary-dark/20 transition-all hover:bg-primary-dark/40 cursor-pointer"></div>
                )}
                {product.images.length > 2 && (
                  <div className="w-2.5 h-2.5 rounded-full bg-primary-dark/20 transition-all hover:bg-primary-dark/40 cursor-pointer"></div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Product Information (50%) */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="bg-surface-white rounded-[2rem] p-8 md:p-10 flex flex-col min-h-[600px] shadow-sm border border-primary-dark/5">
              
              {/* Category & Meta */}
              <div className="mb-6 flex flex-wrap gap-2">
                <span className="bg-primary-dark/5 text-primary-dark px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest">
                  {product.category}
                </span>
                {product.featured && (
                  <span className="bg-secondary/20 text-secondary-dark px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest">
                    Featured
                  </span>
                )}
              </div>
              
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-primary-dark leading-tight mb-4">
                {product.name}
              </h1>
              
              <div className="flex items-center gap-3 mb-8">
                <div className="flex">
                  {renderStars(product.rating)}
                </div>
                <span className="text-sm font-medium text-primary-dark/50">
                  ({product.reviewCount || Math.floor(Math.random() * 200) + 15} reviews)
                </span>
              </div>
              
              <div className="mb-10">
                <div className="flex items-baseline gap-4">
                  <p className="text-4xl font-bold text-primary-dark tracking-tight">
                    ₹{product.price.toFixed(2)}
                  </p>
                  {product.originalPrice && (
                    <p className="text-xl text-primary-dark/40 line-through font-medium">
                      ₹{product.originalPrice.toFixed(2)}
                    </p>
                  )}
                </div>
                <p className="text-sm text-primary-dark/40 mt-2 font-sans italic">
                  Taxes and shipping calculated at checkout.
                </p>
              </div>

              {/* Product Description Snippet */}
              <div className="text-primary-dark/70 text-base leading-relaxed mb-10 font-sans">
                {product.description}
              </div>

              {/* Client Component: Quantity Stepper & Buttons */}
              <ProductActions product={product} />

            </div>
          </div>
        </div>

        {/* More Like This Section */}
        {relatedProducts.length > 0 && (
          <section>
            <div className="flex justify-between items-end mb-12">
              <div className="flex flex-col">
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary-dark">
                  More Like This
                </h2>
                <p className="text-primary-dark/50 mt-2 font-sans italic">
                  Curated specifically for your taste.
                </p>
              </div>
              <Link 
                href={`/discover?category=${encodeURIComponent(product.category)}`}
                className="text-sm font-bold uppercase tracking-widest text-primary-dark border-b-2 border-primary-dark pb-1 hover:text-secondary-dark hover:border-secondary-dark transition-colors hidden md:block"
              >
                View Collection
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
              {relatedProducts.map((relatedProduct: any) => (
                <Link key={relatedProduct.id} href={`/product/${relatedProduct.slug}`}>
                  <ProductCard 
                    product={relatedProduct} 
                  />
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      
      <Footer />
    </>
  );
}
