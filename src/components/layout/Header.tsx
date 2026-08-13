"use client";

import { type KeyboardEvent, useEffect, useState, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { Mic, Search, ShoppingBag, Menu, X } from "lucide-react";
import { useVoiceSearch } from "@/features/search/hooks/useVoiceSearch";
import { normalizeQuery } from "@/features/search/services/normalizeQuery";
import { useCartStore } from "@/features/cart/store";

function HeaderContent() {
  const [searchValue, setSearchValue] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const items = useCartStore((state) => state.items);

  useEffect(() => {
    setMounted(true);
  }, []);

  const cartItemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const router = useRouter();
  const pathname = usePathname();
  const isDiscoverPage = pathname?.startsWith("/discover");
  const isShopPage = pathname !== "/";
  const { scrollY } = useScroll();
  
  const backgroundColor = useTransform(
    scrollY,
    [0, 50],
    ["rgba(201, 245, 64, 1)", "rgba(250, 244, 255, 0.9)"],
  );
  const logoFadeOut = useTransform(scrollY, [0, 50], [1, 0]);
  const logoFadeIn = useTransform(scrollY, [0, 50], [0, 1]);
  const backdropFilter = useTransform(
    scrollY,
    [0, 50],
    ["blur(0px)", "blur(12px)"],
  );

  const goToDiscover = (query: string) => {
    const normalized = normalizeQuery(query);
    if (!normalized) {
      if (pathname === "/discover") {
        router.replace("/discover", { scroll: false });
      }
      return;
    }
    const nextPath = `/discover?q=${encodeURIComponent(normalized)}`;
    if (pathname === "/discover") {
      router.replace(nextPath, { scroll: false });
      return;
    }
    router.push(nextPath);
    setIsMenuOpen(false);
  };

  const searchParams = useSearchParams();
  useEffect(() => {
    const q = searchParams.get("q");
    if (q) {
      setSearchValue(q);
    } else if (pathname === "/discover") {
      setSearchValue("");
    }
  }, [searchParams, pathname]);

  const voice = useVoiceSearch({
    onInterimQuery: (interimQuery) => setSearchValue(interimQuery),
    onFinalQuery: (finalQuery) => {
      setSearchValue(finalQuery);
      goToDiscover(finalQuery);
    },
  });

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      goToDiscover(searchValue);
    }
  };

  useEffect(() => {
    if (!isDiscoverPage) setMobileSearchOpen(false);
  }, [isDiscoverPage]);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMenuOpen]);

  return (
    <>
      <motion.header
        style={{
          backgroundColor,
          backdropFilter,
          WebkitBackdropFilter: backdropFilter,
        }}
        className="fixed top-0 left-0 right-0 z-50 transition-colors duration-200"
      >
        <div className="mx-auto relative flex h-16 max-w-7xl items-center justify-between gap-2 sm:gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 shrink-0 relative z-[60]" aria-label="GiftGenie home">
            <span className="relative block h-10 w-10 shrink-0 md:h-11 md:w-11">
              <motion.div style={{ opacity: logoFadeOut }} className="absolute inset-0">
                <Image
                  src="/images/GiftGenie_logo_design.png"
                  alt="GiftGenie colorful logo"
                  fill
                  priority
                  sizes="(max-width: 767px) 40px, 44px"
                  className="object-contain"
                />
              </motion.div>
              <motion.div style={{ opacity: logoFadeIn }} className="absolute inset-0">
                <Image
                  src="/images/GiftGenie_Logo.png"
                  alt="GiftGenie monochrome logo"
                  fill
                  sizes="(max-width: 767px) 40px, 44px"
                  className="object-contain"
                />
              </motion.div>
            </span>
            <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-primary-dark leading-none">
              GiftGenie
            </span>
          </Link>

          {isDiscoverPage ? (
            <div className="hidden md:flex flex-1 justify-center px-2 lg:px-6">
              <div className="relative w-full max-w-xl">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-primary-dark/50" />
                <input
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search gifts..."
                  className="h-11 w-full rounded-full border border-primary-dark/15 bg-surface-white/85 pl-11 pr-12 text-sm text-primary-dark outline-none transition-colors placeholder:text-primary-dark/50 focus:border-primary-dark/25"
                />
                <button
                  type="button"
                  onClick={voice.triggerVoiceSearch}
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-primary-dark/70 hover:bg-primary-dark/5"
                >
                  {voice.status === "listening" && (
                    <span className="absolute inset-0 animate-ping rounded-full bg-[#4e6300] opacity-30" />
                  )}
                  <Mic className={`h-4 w-4 transition-transform duration-300 ${voice.status === "listening" ? "scale-110 text-[#4e6300]" : ""}`} />
                </button>
              </div>
            </div>
          ) : (
            <div className="hidden md:block flex-1" />
          )}

          <div className="flex items-center space-x-4 md:space-x-6 shrink-0 relative z-[60]">
            <nav className="hidden md:flex items-center space-x-6">
              <Link href="/shop-owners" className="text-sm font-bold uppercase tracking-widest text-primary-dark/80 hover:text-primary-dark">
                For Shop Owners
              </Link>
              {(pathname === "/" || (!isDiscoverPage && pathname !== "/")) && (
                <Link href="/discover" className="text-sm font-bold uppercase tracking-widest text-primary-dark/80 hover:text-primary-dark">
                  Discover
                </Link>
              )}
            </nav>
            
            <div className="flex items-center space-x-0 sm:space-x-1 md:space-x-4">
              {isShopPage && (
                <Link href="/cart" className="relative text-primary-dark/80 hover:text-primary-dark p-1.5 sm:p-2" aria-label="Cart">
                  <ShoppingBag className="w-5 h-5" />
                  {mounted && cartItemCount > 0 && (
                    <span className="absolute top-0 right-0 bg-secondary-container text-black text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                      {cartItemCount}
                    </span>
                  )}
                </Link>
              )}

              {/* Mobile Voice Search (Global) */}
              <button 
                onClick={voice.triggerVoiceSearch} 
                className="md:hidden p-1.5 sm:p-2 text-primary-dark/80 active:scale-90 transition-transform"
                aria-label="Voice search"
              >
                <Mic className={`h-5 w-5 ${voice.status === "listening" ? "text-[#4e6300]" : ""}`} />
              </button>

              {/* Mobile Search Toggle (Discover Only) */}
              {isDiscoverPage && (
                <button 
                  onClick={() => setMobileSearchOpen(!mobileSearchOpen)} 
                  className="md:hidden p-1.5 sm:p-2 text-primary-dark/80 active:scale-90 transition-transform"
                  aria-label={mobileSearchOpen ? "Close search" : "Open search"}
                >
                  <Search className="h-5 w-5" />
                </button>
              )}

              <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)} 
                className="md:hidden p-1.5 sm:p-2 text-primary-dark/80 active:scale-90 transition-transform"
                aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              >
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {isDiscoverPage && mobileSearchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t border-primary-dark/10 px-4 pb-3 pt-2 bg-surface-white/95 backdrop-blur-md overflow-hidden"
            >
              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-primary-dark/50" />
                <input
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search gifts..."
                  className="h-11 w-full rounded-full border border-primary-dark/15 bg-surface-white/90 pl-11 pr-12 text-sm text-primary-dark outline-none transition-colors placeholder:text-primary-dark/50 focus:border-primary-dark/25"
                />
                <button
                  type="button"
                  onClick={voice.triggerVoiceSearch}
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-primary-dark/70 hover:bg-primary-dark/5"
                  aria-label="Voice search"
                >
                  {voice.status === "listening" && (
                    <span className="absolute inset-0 animate-ping rounded-full bg-[#4e6300] opacity-30" />
                  )}
                  <Mic className={`h-4 w-4 transition-transform duration-300 ${voice.status === "listening" ? "scale-110 text-[#4e6300]" : ""}`} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
      
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed inset-0 z-[100] bg-white/98 backdrop-blur-xl pt-24 pb-12 px-8 flex flex-col justify-between md:hidden"
          >
            <div className="absolute top-0 right-0 w-80 h-80 bg-[#C9F540]/30 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/4 pointer-events-none" />
            
            <button
              onClick={() => setIsMenuOpen(false)}
              className="absolute top-6 right-6 p-2 text-primary-dark/80 hover:text-primary-dark hover:bg-black/5 rounded-full transition-colors z-50"
              aria-label="Close menu"
            >
              <X className="h-8 w-8" />
            </button>
            
            <nav className="flex flex-col space-y-10 relative z-10">
              {[
                { name: "Home", href: "/" },

                { name: "Discover", href: "/discover" },
                { name: "Shop Owners", href: "/shop-owners" },
                { name: "Cart", href: "/cart", count: cartItemCount },
              ].map((link, i) => (
                <motion.div
                  key={link.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.1 }}
                >
                  <Link
                    href={link.href}
                    className="text-5xl font-serif font-bold text-primary-dark hover:text-[#4e6300] flex items-center justify-between"
                  >
                    {link.name}
                    {link.count !== undefined && link.count > 0 && (
                      <span className="bg-[#C9F540] text-primary-dark text-xl px-5 py-1 rounded-full font-sans">
                        {link.count}
                      </span>
                    )}
                  </Link>
                </motion.div>
              ))}
              
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                onClick={() => {
                  setIsMenuOpen(false);
                  voice.triggerVoiceSearch();
                }}
                className="w-full bg-[#C9F540] text-primary-dark py-5 rounded-2xl font-bold flex items-center justify-center space-x-3 text-lg active:scale-95 transition-transform"
              >
                <Mic className="w-6 h-6" />
                <span>Voice Search Magic</span>
              </motion.button>
            </nav>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="text-primary-dark/40 text-[10px] font-bold uppercase tracking-[0.3em] relative z-10"
            >
              &copy; 2026 GiftGenie Inc.
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function Header() {
  return (
    <Suspense fallback={<div className="h-16 bg-neon" />}>
      <HeaderContent />
    </Suspense>
  );
}
