"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { RevealText } from "@/components/ui/RevealText";
import { Button } from "@/components/ui/Button";
import { EASE_EDITORIAL } from "@/lib/motion";

export function Hero() {
  return (
    <section
      data-header-theme="dark"
      className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-ink text-cream"
    >
      {/* Ambient background: slow-drifting radial gradient + grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(60% 50% at 30% 20%, rgba(182,138,78,0.16), transparent 60%), radial-gradient(50% 45% at 80% 75%, rgba(182,138,78,0.12), transparent 60%)",
          backgroundSize: "160% 160%",
        }}
      >
        <div className="absolute inset-0 animate-gradient-drift" style={{
          backgroundImage:
            "radial-gradient(45% 40% at 25% 25%, rgba(182,138,78,0.14), transparent 60%), radial-gradient(45% 40% at 75% 80%, rgba(182,138,78,0.10), transparent 60%)",
          backgroundSize: "180% 180%",
        }} />
      </div>
      <div aria-hidden="true" className="grain-overlay animate-grain" />

      <div className="relative mx-auto flex w-full max-w-8xl flex-col items-center px-5 pb-36 pt-32 text-center sm:px-8 lg:px-12 lg:pb-32 lg:pt-24">
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, ease: EASE_EDITORIAL }}
          className="mb-10 lg:mb-4"
        >
          <Image
            src="/logo/mavorra-logo-white.png"
            alt="Mavorra Creative"
            width={340}
            height={168}
            priority
            className="h-auto w-56 sm:w-72 lg:w-80"
          />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, letterSpacing: "0.02em" }}
          animate={{ opacity: 1, letterSpacing: "0.32em" }}
          transition={{ duration: 1.2, delay: 0.5, ease: EASE_EDITORIAL }}
          className="mb-6 text-[11px] lg:mb-5 uppercase text-gold-light sm:text-xs"
        >
          <span className="block text-balance lg:inline">
            Marketing · Branding · Websites · SEO · Systems
          </span>
          <span className="hidden lg:inline">, </span>
          <span className="mt-1.5 block text-balance lg:mt-0 lg:inline">
            London · Accra · New York · GCC
          </span>
        </motion.p>

        <h1 className="max-w-4xl text-balance font-serif text-[2.6rem] leading-[1.08] sm:text-6xl lg:text-7xl">
          <span className="sr-only">
            Mavorra Creative, branding, web design, marketing and software systems agency serving
            the UK, Ghana, the US and the GCC.{" "}
          </span>
          <RevealText text="Built to be noticed. Designed to be remembered." delay={0.7} />
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.5, ease: EASE_EDITORIAL }}
          className="mt-7 max-w-xl lg:mt-6 text-balance text-base leading-relaxed text-cream/70 sm:text-lg"
        >
          Premium marketing and websites to win you more business, and custom
          software systems to run it. For companies that want to look trusted,
          work smarter and grow.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.7, ease: EASE_EDITORIAL }}
          className="mt-10 flex flex-col items-center gap-4 sm:flex-row lg:mt-8"
        >
          <Button href="/contact" variant="solid" tone="onDark">
            Start a project
          </Button>
          <Button href="/systems" variant="outline" tone="onDark">
            Explore our systems
          </Button>
          <Button href="/#packages" variant="ghost" tone="onDark">
            View packages →
          </Button>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 2.1 }}
        className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3"
        aria-hidden="true"
      >
        <span className="text-[10px] uppercase font-tracking-wide text-cream/40">Scroll</span>
        <span className="relative h-10 w-px overflow-hidden bg-cream/20">
          <motion.span
            className="absolute inset-x-0 top-0 h-full bg-gold"
            animate={{ y: ["-100%", "100%"] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
      </motion.div>
    </section>
  );
}
