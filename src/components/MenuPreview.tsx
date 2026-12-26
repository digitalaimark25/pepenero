"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, BookOpen, Expand, FileText, X } from "lucide-react";
import {
  MENU_CATEGORIES,
  RESTAURANT_CONFIG,
  type MenuCategoryId,
  type MenuItem,
} from "@/config/restaurant";
import { BRAND_MEDIA } from "@/config/media";

export function MenuPreview() {
  const [activeId, setActiveId] = useState<MenuCategoryId>("antipasti");
  const [lightboxDish, setLightboxDish] = useState<MenuItem | null>(null);

  const activeCategory =
    MENU_CATEGORIES.find((cat) => cat.id === activeId) ?? MENU_CATEGORIES[0];

  const hasPerDishPhotos = activeCategory.items.some((item) =>
    Boolean(item.image)
  );

  useEffect(() => {
    if (!lightboxDish) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxDish(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxDish]);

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
            Curated directly from our Cairo kitchen — tap any dish photograph
            to view it up close, or browse our full digital menu.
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
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mt-12"
          >
            {hasPerDishPhotos ? (
              /* Editorial Photo-Card Grid (each dish displays its official photograph) */
              <div className="space-y-8">
                <div className="flex flex-col items-center text-center">
                  <p className="font-serif text-2xl font-medium italic leading-tight text-ink sm:text-3xl">
                    {activeCategory.italianHeading}
                  </p>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink/70">
                    {activeCategory.lead}
                  </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2 lg:gap-7">
                  {activeCategory.items.map((dish, idx) => (
                    <motion.article
                      key={dish.name}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.3,
                        delay: idx * 0.04,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="group flex flex-col gap-4 rounded-sm border border-ink/12 bg-[#FAF6EF] p-4 shadow-[0_10px_28px_rgba(14,13,12,0.04)] transition-all duration-300 hover:border-ink/25 hover:shadow-[0_16px_38px_rgba(14,13,12,0.08)] sm:flex-row sm:items-start sm:gap-5 sm:p-5"
                    >
                      {/* Official Dish Photograph (click to enlarge) */}
                      {dish.image && (
                        <button
                          type="button"
                          onClick={() => setLightboxDish(dish)}
                          aria-label={`View full photo of ${dish.name}`}
                          className="relative aspect-[4/3] w-full shrink-0 cursor-pointer overflow-hidden rounded-sm bg-espresso/10 sm:aspect-square sm:w-32 md:w-28 lg:w-36"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={dish.image}
                            alt={dish.name}
                            loading="lazy"
                            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-espresso/65 text-parchment opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100"
                          >
                            <Expand className="h-3.5 w-3.5" />
                          </span>
                        </button>
                      )}

                      {/* Dish Details */}
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-serif text-xl font-semibold leading-tight tracking-[0.01em] text-ink sm:text-[1.4rem]">
                            {dish.name}
                          </h3>
                          {typeof dish.price === "number" && (
                            <span className="shrink-0 whitespace-nowrap font-serif text-lg font-semibold leading-tight text-ink sm:text-xl">
                              {dish.price}{" "}
                              <span className="font-sans text-[10px] font-medium uppercase tracking-[0.12em] text-ink/60">
                                EGP
                              </span>
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          {dish.italianSubtitle && (
                            <p className="font-serif text-sm italic leading-snug text-ink/60">
                              {dish.italianSubtitle}
                            </p>
                          )}
                          {dish.tag && (
                            <span className="shrink-0 rounded-sm bg-terracotta/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-terracotta">
                              {dish.tag}
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-sm leading-relaxed text-ink/78">
                          {dish.description}
                        </p>
                      </div>
                    </motion.article>
                  ))}
                </div>
              </div>
            ) : (
              /* Feature Split Layout for Categories Without Individual Item Photos (Cheese Wheel) */
              <div className="grid gap-8 md:gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
                <div className="lg:col-span-5">
                  <div className="overflow-hidden rounded-sm border border-ink/12 bg-parchment-deep/75 shadow-[0_24px_60px_rgba(14,13,12,0.08)]">
                    <div className="aspect-[4/3] w-full overflow-hidden bg-espresso sm:aspect-[5/4] lg:aspect-[4/5]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={activeCategory.image}
                        alt={activeCategory.imageAlt}
                        className="h-full w-full object-cover object-center"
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
                              <span className="shrink-0 rounded-sm bg-terracotta/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-terracotta">
                                {dish.tag}
                              </span>
                            )}
                          </div>
                          {typeof dish.price === "number" && (
                            <span className="shrink-0 whitespace-nowrap font-serif text-xl font-semibold tracking-[0.02em] text-ink">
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
                </div>
              </div>
            )}

            {/* Tax Notice & Full Menu Buttons */}
            <div className="mt-10 flex flex-col gap-5 border-t border-ink/12 pt-8 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-ink/65">
                {RESTAURANT_CONFIG.menuTaxNote} Dishes, prices, and photos
                synced with our official Cairo menu.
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
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Dish Photo Lightbox Modal */}
      <AnimatePresence>
        {lightboxDish && lightboxDish.image && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxDish.name}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxDish(null)}
              className="absolute inset-0 bg-espresso/85 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-xl overflow-hidden rounded-sm border border-gold/35 bg-surface text-parchment shadow-[0_32px_90px_rgba(0,0,0,0.75)]"
            >
              <button
                type="button"
                onClick={() => setLightboxDish(null)}
                aria-label="Close photo preview"
                className="absolute right-3 top-3 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-warm bg-espresso/80 text-parchment backdrop-blur-sm transition-colors hover:border-gold hover:text-gold"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="aspect-[4/3] w-full overflow-hidden bg-espresso">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={lightboxDish.image}
                  alt={lightboxDish.name}
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <div className="p-6 sm:p-7">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h3 className="font-serif text-2xl font-medium leading-tight text-parchment sm:text-3xl">
                    {lightboxDish.name}
                  </h3>
                  {typeof lightboxDish.price === "number" && (
                    <span className="shrink-0 font-serif text-xl font-semibold text-gold">
                      {lightboxDish.price}{" "}
                      <span className="font-sans text-[10px] uppercase tracking-[0.14em] text-muted">
                        EGP
                      </span>
                    </span>
                  )}
                </div>
                {lightboxDish.italianSubtitle && (
                  <p className="mt-1 font-serif text-sm italic text-gold/80">
                    {lightboxDish.italianSubtitle}
                  </p>
                )}
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {lightboxDish.description}
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
