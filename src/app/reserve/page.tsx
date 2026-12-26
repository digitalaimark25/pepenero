import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Footer } from "@/components/Footer";
import { ReserveStandalone } from "@/components/ReserveStandalone";
import { BRAND_MEDIA } from "@/config/media";

export const metadata: Metadata = {
  title: "Reserve a Table",
  description:
    "Book your table online at Pepenero Korba (Heliopolis) or Pepenero New Cairo (O1 Mall). Real-time seating availability for indoor dining and outdoor terrace.",
};

export default function ReservePage() {
  return (
    <div className="min-h-screen bg-espresso text-parchment">
      <header className="sticky top-0 z-40 border-b border-warm bg-espresso/95 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <Link href="/" aria-label="Back to Pepenero home" className="shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={BRAND_MEDIA.logoLight}
              alt="Pepenero Ristorante Italiano"
              className="h-8 w-auto object-contain md:h-10"
            />
          </Link>
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-xs font-medium uppercase tracking-[0.2em] text-muted transition-colors hover:text-gold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
        </div>
      </header>

      <main className="grain-overlay bg-[#12100E] px-5 py-20 sm:px-8 md:py-28 lg:px-12">
        <div className="mx-auto max-w-5xl">
          <div className="mb-14 text-center">
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
              Prenota un Tavolo
            </p>
            <h1 className="mb-5 font-serif text-4xl font-medium leading-[1.15] tracking-[0.02em] text-parchment sm:text-5xl">
              Reserve a Table
            </h1>
            <div
              aria-hidden="true"
              className="mx-auto mb-5 h-px w-16 bg-gold/50"
            />
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              Book directly for Korba (Heliopolis) or New Cairo (O1 Mall) with
              live 30-minute seating availability and instant digital pass
              confirmation.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="min-h-[460px] animate-pulse rounded-sm border border-warm bg-surface" />
            }
          >
            <ReserveStandalone />
          </Suspense>
        </div>
      </main>

      <Footer />
    </div>
  );
}
