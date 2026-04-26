"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { Search, ShoppingBag, User } from "lucide-react";

export function Header() {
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

  return (
    <motion.header
      style={{
        backgroundColor,
        backdropFilter,
        WebkitBackdropFilter: backdropFilter,
      }}
      className="fixed top-0 left-0 right-0 z-50 transition-colors duration-200"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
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

        {/* Navigation */}
        <nav className="hidden md:flex items-center space-x-8 text-sm font-medium">
          <Link
            href="/discover"
            className="text-primary-dark/80 hover:text-primary-dark transition-colors"
          >
            Discover
          </Link>
          <Link
            href="/gift-guides"
            className="text-primary-dark/80 hover:text-primary-dark transition-colors"
          >
            Gift Guides
          </Link>
          <Link
            href="/occasions"
            className="text-primary-dark/80 hover:text-primary-dark transition-colors"
          >
            Occasions
          </Link>
          <Link
            href="/ai-shop"
            className="text-primary-dark/80 hover:text-primary-dark transition-colors"
          >
            AI Shop
          </Link>
        </nav>

        {/* Utilities */}
        <div className="flex items-center space-x-6">
          <Link
            href="/shop-owners"
            className="hidden lg:block text-sm font-medium text-primary-dark/80 hover:text-primary-dark"
          >
            For Shop Owners
          </Link>
          <div className="flex items-center space-x-4">
            <button className="text-primary-dark/80 hover:text-primary-dark cursor-pointer">
              <Search className="h-5 w-5" />
              <span className="sr-only">Search</span>
            </button>
            <button className="text-primary-dark/80 hover:text-primary-dark cursor-pointer">
              <User className="h-5 w-5" />
              <span className="sr-only">Account</span>
            </button>
            <button className="text-primary-dark/80 hover:text-primary-dark relative cursor-pointer">
              <ShoppingBag className="h-5 w-5" />
              <span className="sr-only">Cart</span>
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary-dark text-[10px] font-bold text-white">
                0
              </span>
            </button>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
