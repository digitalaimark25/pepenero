"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, BookOpen, FileText } from "lucide-react";
import {
  MENU_CATEGORIES,
  RESTAURANT_CONFIG,
  type MenuCategoryId,
} from "@/config/restaurant";
import { BRAND_MEDIA } from "@/config/media";

export function MenuPreview() {
  const [activeId, setActiveId] = useState<MenuCategoryId>("cheese-wheel");

  const activeCategory =
    MENU_CATEGORIES.find((cat) => cat.id === activeId) ?? MENU_CATEGORIES[0];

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
            Official Menu Highlights
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-ink/75 sm:text-base">
            Curated directly from our Cairo kitchen — featuring our signature
            Monday &amp; Wednesday Cheese Wheel pasta, buffalo mozzarella pizza,
            and family recipes.
          </p>
        </motion.div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Menu categories"
          className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-4 border-b border-ink/12 pb-4 sm:gap-x-9"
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
                onClick={() => setActiveId(category.id)}
                className={`relative cursor-pointer px-1 pb-2.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors duration-300 sm:text-[13px] sm:tracking-[0.2em] ${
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
            {/* Editorial Photograph Card */}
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
                      duration: 0.3,
                      delay: idx * 0.04,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="flex flex-col gap-1.5 py-5 sm:py-6"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h3 className="font-serif text-2xl font-semibold leading-tight tracking-[0.01em] text-ink sm:text-[1.68rem]">
                          {dish.name}
                        </h3>
                        {dish.tag && (
                          <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.2em] text-terracotta">
                            {dish.tag}
                          </span>
                        )}
                      </div>
                      {typeof dish.price === "number" && (
                        <span className="shrink-0 font-serif text-xl font-semibold tracking-[0.02em] text-ink">
                          {dish.price}{" "}
                          <span className="font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-ink/60">
                            EGP
                          </span>
                        </span>
                      )}
                    </div>
                    {dish.italianSubtitle && (
                      <p className="font-serif text-sm italic leading-snug text-ink/60">
                        {dish.italianSubtitle}
                      </p>
                    )}
                    <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink/80">
                      {dish.description}
                    </p>
                  </motion.div>
                ))}
              </div>

              {/* Tax Notice & Full Menu Buttons */}
              <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-relaxed text-ink/65">
                  {RESTAURANT_CONFIG.menuTaxNote} Prices synced with our
                  official Cairo menu.
                </p>
                <div className="flex flex-col gap-3 sm:flex-row sm:shrink-0">
                  <a
                    href={RESTAURANT_CONFIG.cheeseWheelMenuUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-ink/25 bg-transparent px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ink transition-all duration-300 hover:border-terracotta hover:text-terracotta"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Cheese Wheel PDF
                  </a>
                  <a
                    href={RESTAURANT_CONFIG.fullMenuUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-ink px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-parchment transition-all duration-300 hover:bg-terracotta"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Full Menu
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
