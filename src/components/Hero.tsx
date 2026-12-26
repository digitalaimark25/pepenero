"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { BRAND_MEDIA, SITE_MEDIA } from "@/config/media";
import { RESTAURANT_CONFIG } from "@/config/restaurant";

export function Hero() {
  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-espresso px-5 pb-20 pt-28 sm:px-8 md:pt-36 lg:px-12"
    >
      {/* Atmospheric Full-Bleed Background */}
      <motion.div
        initial={{ scale: 1.06 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none absolute inset-0"
      >
        <Image
          src={SITE_MEDIA.heroBackground}
          alt="Candlelit evening table setting inside an upscale Italian dining room"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      </motion.div>

      {/* Moody Layered Gradient Scrims for Contrast & Warmth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-espresso/85 via-espresso/62 to-espresso"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(198,162,101,0.12)_0%,rgba(14,13,12,0.55)_52%,rgba(14,13,12,0.92)_100%)]"
      />

      {/* Centered Editorial Composition */}
      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center text-center">
        {/* Eyebrow Origin */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="mb-5 text-[11px] font-medium uppercase tracking-[0.34em] text-gold sm:text-xs"
        >
          Cairo · Korba &amp; New Cairo
        </motion.p>

        {/* Centered Transparent PNG Brand Logo */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="flex w-full justify-center"
        >
          <h1 className="sr-only">
            Pepenero Ristorante Italiano — Authentic Italian Dining in Cairo
          </h1>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={BRAND_MEDIA.logoLight}
            alt="Pepenero Ristorante Italiano"
            className="mx-auto h-16 w-auto max-w-full object-contain drop-shadow-[0_12px_36px_rgba(0,0,0,0.65)] sm:h-20 md:h-24"
          />
        </motion.div>

        {/* Delicate Hairline Ornament */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0.4 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden="true"
          className="my-8 flex w-44 items-center gap-3 sm:w-56"
        >
          <span className="h-px flex-1 bg-gold/45" />
          <span className="h-1.5 w-1.5 rotate-45 bg-terracotta" />
          <span className="h-px flex-1 bg-gold/45" />
        </motion.div>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mb-5 max-w-2xl font-serif text-xl font-normal italic leading-[1.45] tracking-[0.015em] text-parchment/95 sm:text-2xl md:text-[1.72rem]"
        >
          {RESTAURANT_CONFIG.tagline}
        </motion.p>

        {/* Hours Whisper */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.65 }}
          className="text-[11px] uppercase leading-relaxed tracking-[0.26em] text-muted sm:text-xs"
        >
          Open Daily · 12:00 PM – 12:00 AM
        </motion.p>

        {/* Primary & Secondary CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 flex w-full flex-col items-center justify-center gap-4 sm:w-auto sm:flex-row sm:gap-5"
        >
          <a
            href="#reserve"
            className="inline-flex w-full items-center justify-center whitespace-nowrap rounded-sm bg-gold px-9 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-espresso shadow-[0_10px_28px_rgba(198,162,101,0.22)] transition-all duration-300 hover:bg-gold-soft hover:shadow-[0_14px_34px_rgba(198,162,101,0.3)] active:scale-[0.98] sm:w-auto"
          >
            Reserve a Table
          </a>
          <a
            href="#branches"
            className="inline-flex w-full items-center justify-center whitespace-nowrap rounded-sm border border-parchment/30 bg-espresso/30 px-9 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-parchment backdrop-blur-sm transition-all duration-300 hover:border-gold hover:bg-gold/10 hover:text-gold sm:w-auto"
          >
            Explore Branches
          </a>
        </motion.div>

        {/* Normal-flow Scroll Cue (never collides with CTAs on short screens) */}
        <motion.a
          href="#experience"
          aria-label="Scroll to signature experiences"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 0.8 }}
          className="mt-14 inline-flex flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-muted transition-colors hover:text-gold"
        >
          <span>Discover</span>
          <motion.span
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          >
            <ArrowDown className="h-4 w-4 text-gold/80" />
          </motion.span>
        </motion.a>
      </div>
    </section>
  );
}
