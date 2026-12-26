"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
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
          ? "bg-espresso/90 backdrop-blur-md border-b border-warm shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
          : "bg-gradient-to-b from-espresso/80 via-espresso/40 to-transparent border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Brand Wordmark */}
        <Link
          href="#top"
          onClick={() => setMobileOpen(false)}
          className="group flex items-center focus-visible:rounded-sm"
          aria-label="Pepenero Ristorante Italiano — Back to top"
        >
          <Image
            src={BRAND_MEDIA.logoLight}
            alt="Pepenero Ristorante Italiano"
            width={154}
            height={53}
            priority
            className="h-9 w-auto transition-opacity duration-300 group-hover:opacity-90 sm:h-10"
          />
        </Link>

        {/* Desktop Anchor Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-10 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative py-1 text-xs font-medium uppercase tracking-[0.22em] text-parchment/80 transition-colors duration-300 hover:text-gold"
            >
              {link.label}
              <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100" />
            </a>
          ))}
        </nav>

        {/* Desktop Primary CTA */}
        <div className="hidden items-center md:flex">
          <a
            href="#reserve"
            className="inline-flex items-center justify-center rounded-sm bg-gold px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-espresso transition-all duration-300 hover:bg-gold-soft active:scale-[0.98]"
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
          className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-warm text-parchment transition-colors hover:border-gold hover:text-gold md:hidden"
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
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-warm bg-espresso/98 backdrop-blur-lg md:hidden"
          >
            <div className="flex flex-col gap-1 px-6 py-6">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-warm/60 py-3.5 text-sm font-medium uppercase tracking-[0.22em] text-parchment/90 transition-colors hover:text-gold"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#reserve"
                onClick={() => setMobileOpen(false)}
                className="mt-5 inline-flex items-center justify-center rounded-sm bg-gold px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-espresso transition-colors hover:bg-gold-soft"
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
