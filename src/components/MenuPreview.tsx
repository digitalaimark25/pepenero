"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, BookOpen } from "lucide-react";
import {
  MENU_CATEGORIES,
  RESTAURANT_CONFIG,
  type MenuCategoryId,
} from "@/config/restaurant";
import { BRAND_MEDIA } from "@/config/media";

export function MenuPreview() {
  const [activeId, setActiveId] = useState<MenuCategoryId>("antipasti");
  const [showMenuNotice, setShowMenuNotice] = useState(false);

  const activeCategory =
    MENU_CATEGORIES.find((cat) => cat.id === activeId) ?? MENU_CATEGORIES[0];

  const handleFullMenuClick = () => {
    if (RESTAURANT_CONFIG.fullMenuIsPlaceholder) {
      setShowMenuNotice(true);
    }
  };

  return (
    <section
      id="signatures"
      className="relative overflow-hidden bg-parchment py-20 text-ink md:py-28"
    >
      {/* Subtle Decorative Framing Lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-5 top-4 h-px bg-ink/10 sm:inset-x-8"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-5 bottom-4 h-px bg-ink/10 sm:inset-x-8"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center text-center"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={BRAND_MEDIA.logoDark}
            alt="Pepenero Ristorante Italiano"
            className="mb-6 h-10 w-auto object-contain sm:h-12"
          />
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.32em] text-terracotta">
            A Taste of Pepenero
          </p>
          <h2 className="mb-5 font-serif text-4xl font-medium leading-[1.15] tracking-[0.02em] text-ink sm:text-5xl">
            Curated Menu Preview
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-ink/75 sm:text-base">
            Timeless recipes from Rome, Milan, and Puglia—prepared fresh daily
            using imported Italian cheeses, San Marzano tomatoes, and slow-aged
            dough.
          </p>
        </motion.div>

        {/* Category Tabs (clean spacing & underline aligned directly to each tab) */}
        <div
          role="tablist"
          aria-label="Menu categories"
          className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-4 border-b border-ink/12 pb-4 sm:gap-x-10"
        >
          {MENU_CATEGORIES.map((category) => {
            const isActive = category.id === activeId;
            return (
              <button
                key={category.id}
                role="tab"
                type="button"
                id={`tab-${category.id}`}
                aria-selected={isActive}
                aria-controls={`panel-${category.id}`}
                onClick={() => {
                  setActiveId(category.id);
                  setShowMenuNotice(false);
                }}
                className={`relative cursor-pointer px-1 pb-2.5 text-xs font-semibold uppercase tracking-[0.2em] transition-colors duration-300 sm:text-[13px] sm:tracking-[0.22em] ${
                  isActive ? "text-ink" : "text-ink/55 hover:text-ink/90"
                }`}
              >
                {category.label}
                {isActive && (
                  <motion.span
                    layoutId="menu-active-underline"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-terracotta"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Active Category Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory.id}
            role="tabpanel"
            id={`panel-${activeCategory.id}`}
            aria-labelledby={`tab-${activeCategory.id}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="mt-12 grid gap-8 md:gap-10 lg:grid-cols-12 lg:items-start lg:gap-14"
          >
            {/* Editorial Photograph Card (caption in normal flex flow below photo) */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-sm border border-ink/12 bg-parchment-deep/75 shadow-[0_24px_60px_rgba(14,13,12,0.08)]">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-espresso sm:aspect-[5/4] lg:aspect-[4/5]">
                  <Image
                    src={activeCategory.image}
                    alt={activeCategory.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover object-center"
                  />
                </div>
                <div className="flex flex-col gap-2 p-6 sm:p-8">
                  <p className="font-serif text-2xl font-medium italic leading-tight tracking-[0.02em] text-ink sm:text-3xl">
                    {activeCategory.italianHeading}
                  </p>
                  <p className="text-sm leading-relaxed text-ink/75">
                    {activeCategory.lead}
                  </p>
                </div>
              </div>
            </div>

            {/* Dish List Column */}
            <div className="lg:col-span-7">
              <div className="divide-y divide-ink/12 border-y border-ink/12">
                {activeCategory.items.map((dish, idx) => (
                  <motion.div
                    key={dish.name}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.35,
                      delay: idx * 0.05,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="flex flex-col gap-2 py-6 sm:py-7"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5">
                      <h3 className="font-serif text-2xl font-semibold leading-tight tracking-[0.01em] text-ink sm:text-[1.75rem]">
                        {dish.name}
                      </h3>
                      {dish.tag && (
                        <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.24em] text-terracotta">
                          {dish.tag}
                        </span>
                      )}
                    </div>
                    <p className="font-serif text-sm italic leading-snug text-ink/60 sm:text-[0.95rem]">
                      {dish.italianSubtitle}
                    </p>
                    <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink/80">
                      {dish.description}
                    </p>
                  </motion.div>
                ))}
              </div>

              {/* Full Menu Action */}
              <div className="mt-8 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-relaxed text-ink/65">
                  A curated selection of house favorites. Seasonal specials
                  available daily at both Cairo locations.
                </p>
                {RESTAURANT_CONFIG.fullMenuIsPlaceholder ? (
                  <button
                    type="button"
                    onClick={handleFullMenuClick}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-sm bg-ink px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-parchment transition-all duration-300 hover:bg-terracotta"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    View Full Menu
                  </button>
                ) : (
                  <a
                    href={RESTAURANT_CONFIG.fullMenuUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-sm bg-ink px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-parchment transition-all duration-300 hover:bg-terracotta"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    View Full Menu
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              {/* Graceful Placeholder Notice */}
              <AnimatePresence>
                {showMenuNotice && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="mt-5 rounded-sm border border-ink/15 bg-parchment-deep p-5 text-xs leading-relaxed text-ink/80"
                  >
                    <span className="font-semibold text-ink">
                      Full digital menu PDF link is configurable:
                    </span>{" "}
                    set{" "}
                    <code className="rounded bg-ink/10 px-1.5 py-0.5 font-mono text-[11px]">
                      fullMenuUrl
                    </code>{" "}
                    and{" "}
                    <code className="rounded bg-ink/10 px-1.5 py-0.5 font-mono text-[11px]">
                      fullMenuIsPlaceholder: false
                    </code>{" "}
                    in{" "}
                    <code className="rounded bg-ink/10 px-1.5 py-0.5 font-mono text-[11px]">
                      src/config/restaurant.ts
                    </code>
                    .
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
