"use client";

import { type KeyboardEvent, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion, useScroll, useTransform } from "framer-motion";
import { Mic, Search, ShoppingBag, User } from "lucide-react";
import { useVoiceSearch } from "@/features/search/hooks/useVoiceSearch";
import { normalizeQuery } from "@/features/search/services/normalizeQuery";
import { useCartStore } from "@/features/cart/store";

export function Header() {
  const [searchValue, setSearchValue] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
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
    ["rgba(201, 245, 64, 1)", "rgba(250, 244, 255, 0.9)"], // neon to lavender with blur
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
    
    // If query is blanked, clear the search param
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
  };

  // Sync search value with URL param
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
    onInterimQuery: (interimQuery) => {
      setSearchValue(interimQuery);
    },
    onFinalQuery: (finalQuery) => {
      setSearchValue(finalQuery);
      goToDiscover(finalQuery);
    },
  });

  const submitSearch = () => {
    goToDiscover(searchValue);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    submitSearch();
  };

  useEffect(() => {
    if (!isDiscoverPage) {
      setMobileSearchOpen(false);
    }
  }, [isDiscoverPage]);

  return (
    <motion.header
      style={{
        backgroundColor,
        backdropFilter,
        WebkitBackdropFilter: backdropFilter,
      }}
      className="fixed top-0 left-0 right-0 z-50 transition-colors duration-200"
    >
      <div className="mx-auto relative flex h-16 max-w-7xl items-center justify-between gap-4 px-6">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 shrink-0"
          aria-label="GiftGenie home"
        >
          <span className="relative block h-10 w-10 shrink-0 md:h-11 md:w-11">
            <motion.div
              style={{ opacity: logoFadeOut }}
              className="absolute inset-0"
            >
              <Image
                src="/images/GiftGenie_logo_design.png"
                alt="GiftGenie colorful logo"
                fill
                priority
                sizes="(max-width: 767px) 40px, 44px"
                className="object-contain"
              />
            </motion.div>
            <motion.div
              style={{ opacity: logoFadeIn }}
              className="absolute inset-0"
            >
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

        {/* Center Section: Conditional Rendering based on Page */}
        {isDiscoverPage ? (
          <div className="hidden md:flex flex-1 justify-center px-2 lg:px-6">
            <div className="relative w-full max-w-xl">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-primary-dark/50" />
              <input
                type="text"
                value={searchValue}
                onChange={(event) => {
                  const val = event.target.value;
                  setSearchValue(val);
                  if (val === "" && pathname === "/discover") {
                    goToDiscover("");
                  }
                }}
                onKeyDown={handleKeyDown}
                placeholder="Search gifts..."
                className="h-11 w-full rounded-full border border-primary-dark/15 bg-surface-white/85 pl-11 pr-12 text-sm text-primary-dark outline-none transition-colors placeholder:text-primary-dark/50 focus:border-primary-dark/25"
                aria-label="Search gifts"
              />
              <button
                type="button"
                onClick={voice.triggerVoiceSearch}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-primary-dark/70 transition-colors hover:bg-primary-dark/5 hover:text-primary-dark"
                aria-label="Voice search"
              >
                {voice.status === "listening" && (
                  <span className="absolute inset-0 animate-ping rounded-full bg-[#4e6300] opacity-30" />
                )}
                <Mic className={`relative z-10 h-4 w-4 transition-transform duration-300 ${voice.status === "listening" ? "scale-110 text-[#4e6300]" : ""}`} />
              </button>
            </div>
          </div>
        ) : (
          <div className="hidden md:block flex-1" />
        )}

        {/* Utilities */}
        <div className="flex items-center space-x-6 shrink-0">
          <Link
            href="/shop-owners"
            className="text-sm font-bold uppercase tracking-widest text-primary-dark/80 hover:text-primary-dark transition-colors"
          >
            For Shop Owners
          </Link>

          {(pathname === "/" || (!isDiscoverPage && pathname !== "/")) && (
            <Link
              href="/discover"
              className="text-sm font-bold uppercase tracking-widest text-primary-dark/80 hover:text-primary-dark transition-colors"
            >
              Discover
            </Link>
          )}
          
          {isShopPage && (
            <div className="flex items-center space-x-4">
              <Link href="/cart" className="relative text-primary-dark/80 hover:text-primary-dark transition-colors" aria-label="Cart">
                <ShoppingBag className="w-5 h-5" />
                {mounted && cartItemCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-secondary-container text-black text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {cartItemCount}
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={() => setMobileSearchOpen((prev) => !prev)}
                className="md:hidden text-primary-dark/80 hover:text-primary-dark"
                aria-label="Open search"
              >
                <Search className="h-5 w-5" />
                <span className="sr-only">Toggle search</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {isDiscoverPage && mobileSearchOpen ? (
        <div className="md:hidden border-t border-primary-dark/10 px-4 pb-3 pt-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-primary-dark/50" />
            <input
              type="text"
              value={searchValue}
              onChange={(event) => {
                const val = event.target.value;
                setSearchValue(val);
                if (val === "" && pathname === "/discover") {
                  goToDiscover("");
                }
              }}
              onKeyDown={handleKeyDown}
              placeholder="Search gifts..."
              className="h-11 w-full rounded-full border border-primary-dark/15 bg-surface-white/90 pl-11 pr-12 text-sm text-primary-dark outline-none transition-colors placeholder:text-primary-dark/50 focus:border-primary-dark/25"
              aria-label="Search gifts"
            />
            <button
              type="button"
              onClick={voice.triggerVoiceSearch}
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-primary-dark/70 transition-colors hover:bg-primary-dark/5 hover:text-primary-dark"
              aria-label="Voice search"
            >
              {voice.status === "listening" && (
                <span className="absolute inset-0 animate-ping rounded-full bg-[#4e6300] opacity-30" />
              )}
              <Mic className={`relative z-10 h-4 w-4 transition-transform duration-300 ${voice.status === "listening" ? "scale-110 text-[#4e6300]" : ""}`} />
            </button>
          </div>
          {voice.error ? <p className="mt-2 text-xs text-primary-dark/60">{voice.error.message}</p> : null}
        </div>
      ) : null}
    </motion.header>
  );
}
