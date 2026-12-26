import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Footer } from "@/components/Footer";
import { ReserveStandalone } from "@/components/ReserveStandalone";
import { BRAND_MEDIA } from "@/config/media";

export const metadata: Metadata = {
  title: "Reserve a Table | Pepenero Ristorante Italiano",
  description:
    "Book your table online at Pepenero Korba (Heliopolis) or Pepenero New Cairo (O1 Mall). Real-time seating availability for indoor dining and outdoor terrace.",
};

export default function ReservePage() {
  return (
    <div className="min-h-screen bg-espresso text-parchment">
      <header className="border-b border-warm bg-espresso/95 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-5xl items-center justify-between px-5 sm:px-8">
          <Link href="/" aria-label="Back to Pepenero home">
            <Image
              src={BRAND_MEDIA.logoLight}
              alt="Pepenero Ristorante Italiano"
              width={154}
              height={53}
              priority
              className="h-9 w-auto"
            />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-muted transition-colors hover:text-gold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
        </div>
      </header>

      <main className="grain-overlay bg-[#12100E] px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
              Prenota un Tavolo
            </p>
            <h1 className="mt-4 font-serif text-4xl font-medium tracking-[0.02em] text-parchment sm:text-5xl">
              Reserve a Table
            </h1>
            <div
              aria-hidden="true"
              className="mx-auto my-6 h-px w-16 bg-gold/50"
            />
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-muted sm:text-[0.95rem]">
              Book directly for Korba (Heliopolis) or New Cairo (O1 Mall) with
              live 30-minute seating availability and instant digital pass
              confirmation.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="h-[460px] animate-pulse rounded-sm border border-warm bg-surface" />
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
