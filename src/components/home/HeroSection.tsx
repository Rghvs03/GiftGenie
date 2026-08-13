"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import NextImage from "next/image";
import { useRouter } from "next/navigation";

export function HeroSection() {
  const router = useRouter();

  return (
    <section className="relative overflow-hidden bg-neon pt-32 pb-24 lg:pt-36 lg:pb-32 xl:pt-48 text-primary-dark">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-6 lg:gap-12 xl:gap-8 items-center">
          {/* Left Content */}
          <div className="max-w-2xl md:max-w-xl lg:max-w-2xl">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="font-serif text-[2.4rem] sm:text-[3rem] md:text-[3rem] lg:text-[4.4rem] xl:text-[5.5rem] font-bold leading-[1.05] tracking-tight mb-8"
            >
              <span className="block whitespace-nowrap">
                The Gift They&apos;ll
              </span>{" "}
              <span className="block whitespace-nowrap">Actually Love.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
              className="text-lg md:text-xl text-primary-dark/80 mb-10 max-w-lg leading-relaxed"
            >
              Say goodbye to generic gifting. Our AI-curated boutique finds the
              perfect match for every personality, delivered with a touch of
              magic.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Button
                size="lg"
                className="w-full sm:w-auto min-w-50 font-bold"
                onClick={() => router.push("/discover")}
              >
                Start Shopping
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto min-w-50 border-primary-dark text-primary-dark font-bold hover:bg-black/5"
                onClick={() => router.push("/shop-owners")}
              >
                For Shop Owners →
              </Button>
            </motion.div>
          </div>

          {/* Right Content - Mascot Image */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.2 }}
            className="relative h-80 sm:h-96 md:h-104 lg:h-124 w-full md:justify-self-end md:translate-x-6 lg:translate-x-10"
          >
            <NextImage
              src="/images/gift_genie_mascot.webp"
              alt="Neon Genie mascot with gift box"
              fill
              priority
              sizes="(max-width: 767px) 90vw, (max-width: 1279px) 45vw, 520px"
              className="object-contain animate-pulse"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
