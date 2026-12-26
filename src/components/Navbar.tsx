"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { BRAND_MEDIA } from "@/config/media";

const NAV_LINKS = [
  { label: "Experience", href: "#experience" },
  { label: "Signatures", href: "#signatures" },
  { label: "Branches", href: "#branches" },
] as const;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-200 ${
        scrolled || mobileOpen
          ? "border-b border-warm bg-espresso/92 backdrop-blur-md shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
          : "border-b border-transparent bg-gradient-to-b from-espresso/85 via-espresso/45 to-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        {/* Transparent PNG Brand Logo */}
        <Link
          href="#top"
          onClick={() => setMobileOpen(false)}
          className="group flex shrink-0 items-center py-1 focus-visible:rounded-sm"
          aria-label="Pepenero Ristorante Italiano — Back to top"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={BRAND_MEDIA.logoLight}
            alt="Pepenero Ristorante Italiano"
            className="h-8 w-auto object-contain transition-opacity duration-300 group-hover:opacity-90 md:h-10"
          />
        </Link>

        {/* Desktop Anchor Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 md:flex lg:gap-10"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative py-1.5 text-xs font-medium uppercase tracking-[0.22em] text-parchment/85 transition-colors duration-300 hover:text-gold"
            >
              {link.label}
              <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100" />
            </a>
          ))}
        </nav>

        {/* Desktop Primary CTA */}
        <div className="hidden shrink-0 items-center md:flex">
          <a
            href="#reserve"
            className="inline-flex items-center justify-center whitespace-nowrap rounded-sm bg-gold px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-espresso transition-all duration-300 hover:bg-gold-soft active:scale-[0.98]"
          >
            Reserve a Table
          </a>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-warm text-parchment transition-colors hover:border-gold hover:text-gold md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-warm bg-espresso/98 backdrop-blur-lg md:hidden"
          >
            <div className="flex flex-col gap-1 px-6 py-6">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-warm/60 py-4 text-sm font-medium uppercase tracking-[0.22em] text-parchment/90 transition-colors hover:text-gold"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#reserve"
                onClick={() => setMobileOpen(false)}
                className="mt-6 inline-flex items-center justify-center rounded-sm bg-gold px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-espresso transition-colors hover:bg-gold-soft"
              >
                Reserve a Table
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
