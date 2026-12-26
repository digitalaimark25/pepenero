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
      className="relative overflow-hidden bg-parchment py-24 text-ink sm:py-28 lg:py-32"
    >
      {/* Subtle Decorative Framing Lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-4 h-px bg-ink/10 sm:inset-x-8"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 bottom-4 h-px bg-ink/10 sm:inset-x-8"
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
          <Image
            src={BRAND_MEDIA.logoDark}
            alt="Pepenero crest"
            width={168}
            height={58}
            className="mb-5 h-9 w-auto opacity-90 sm:h-10"
          />
          <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-terracotta">
            A Taste of Pepenero
          </p>
          <h2 className="mt-3 font-serif text-4xl font-medium tracking-[0.02em] text-ink sm:text-5xl">
            Curated Menu Preview
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink/70 sm:text-[0.95rem]">
            Timeless recipes from Rome, Milan, and Puglia—prepared fresh daily
            using imported Italian cheeses, San Marzano tomatoes, and slow-aged
            dough.
          </p>
        </motion.div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Menu categories"
          className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-5 border-b border-ink/12 pb-3 sm:gap-x-10 sm:gap-y-3"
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
                className={`relative cursor-pointer pb-2.5 text-xs font-semibold uppercase tracking-[0.2em] transition-colors duration-300 sm:pb-3 sm:text-[13px] sm:tracking-[0.22em] ${
                  isActive ? "text-ink" : "text-ink/50 hover:text-ink/85"
                }`}
              >
                {category.label}
                {isActive && (
                  <motion.span
                    layoutId="menu-active-underline"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-terracotta sm:-bottom-[13px]"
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
            className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-14"
          >
            {/* Editorial Photograph Column */}
            <div className="lg:col-span-5">
              <div className="border border-ink/12 bg-parchment-deep/70 p-3 shadow-[0_24px_60px_rgba(14,13,12,0.08)]">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-espresso sm:aspect-[5/4] lg:aspect-[4/5]">
                  <Image
                    src={activeCategory.image}
                    alt={activeCategory.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover object-center"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-6 text-parchment">
                    <p className="font-serif text-2xl italic tracking-[0.02em] sm:text-3xl">
                      {activeCategory.italianHeading}
                    </p>
                  </div>
                </div>
                <p className="px-2 pb-1 pt-4 text-xs leading-relaxed text-ink/70 sm:text-[13px]">
                  {activeCategory.lead}
                </p>
              </div>
            </div>

            {/* Dish List Column */}
            <div className="lg:col-span-7">
              <div className="divide-y divide-ink/12 border-t border-b border-ink/12">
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
                    className="py-6 transition-colors duration-300 sm:py-7"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h3 className="font-serif text-2xl font-semibold tracking-[0.01em] text-ink sm:text-[1.75rem]">
                        {dish.name}
                      </h3>
                      {dish.tag && (
                        <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-terracotta">
                          {dish.tag}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 font-serif text-sm italic text-ink/60 sm:text-[0.95rem]">
                      {dish.italianSubtitle}
                    </p>
                    <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-ink/78">
                      {dish.description}
                    </p>
                  </motion.div>
                ))}
              </div>

              {/* Full Menu Action */}
              <div className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-relaxed text-ink/60">
                  A curated selection of house favorites. Seasonal specials
                  available daily at both Cairo locations.
                </p>
                {RESTAURANT_CONFIG.fullMenuIsPlaceholder ? (
                  <button
                    type="button"
                    onClick={handleFullMenuClick}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-2.5 rounded-sm bg-ink px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-parchment transition-all duration-300 hover:bg-terracotta"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    View Full Menu
                  </button>
                ) : (
                  <a
                    href={RESTAURANT_CONFIG.fullMenuUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-2.5 rounded-sm bg-ink px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-parchment transition-all duration-300 hover:bg-terracotta"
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
                    className="mt-5 rounded-sm border border-ink/15 bg-parchment-deep px-5 py-4 text-xs leading-relaxed text-ink/80"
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
