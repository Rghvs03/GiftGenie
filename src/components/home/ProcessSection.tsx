"use client"

import { motion } from "framer-motion"

export function ProcessSection() {
  const steps = [
    {
      number: "1",
      title: "Share the Vibe",
      description: "Tell us who you're shopping for, the occasion, and three words that describe their personality."
    },
    {
      number: "2",
      title: "Genie Magic",
      description: "Our AI scans thousands of premium products to curate a personalized selection of the top 3 matches."
    },
    {
      number: "3",
      title: "Perfect Delivery",
      description: "Choose your match, add a custom note, and we handle the luxe wrapping and tracked shipping."
    }
  ]

  return (
    <section className="bg-lavender py-32 px-6">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-16 md:gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              className="relative"
            >
              {/* Background Giant Number */}
              <div className="absolute -top-20 -left-6 text-[180px] font-serif font-bold text-primary-dark/5 select-none pointer-events-none leading-none">
                {step.number}
              </div>

              <div className="relative z-10 pt-16">
                <h3 className="font-serif text-2xl font-bold text-primary-dark mb-4">
                  {step.title}
                </h3>
                <p className="text-primary-dark/70 text-base leading-relaxed">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
