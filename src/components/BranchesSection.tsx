"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import {
  Armchair,
  Car,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
} from "lucide-react";
import { BRANCHES, type BranchId } from "@/config/restaurant";

interface BranchesSectionProps {
  onSelectBranch: (branchId: BranchId) => void;
}

export function BranchesSection({ onSelectBranch }: BranchesSectionProps) {
  const handleReserveClick = (branchId: BranchId) => {
    onSelectBranch(branchId);
    const target = document.getElementById("reserve");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      id="branches"
      className="grain-overlay relative border-t border-warm bg-espresso py-24 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
            Two Cairo Addresses
          </p>
          <h2 className="mt-4 font-serif text-4xl font-medium tracking-[0.02em] text-parchment sm:text-5xl">
            Our Two Branches
          </h2>
          <div
            aria-hidden="true"
            className="mx-auto my-6 h-px w-16 bg-gold/50"
          />
          <p className="text-sm leading-relaxed text-muted sm:text-[0.95rem]">
            The same warm kitchen, two distinct neighborhoods—whether an
            intimate evening beneath Korba&apos;s heritage arcades or a breezy
            gathering at O1 Mall in New Cairo.
          </p>
        </motion.div>

        {/* Side-by-Side Branch Cards */}
        <div className="mt-16 grid gap-8 lg:grid-cols-2 lg:gap-10">
          {BRANCHES.map((branch, idx) => (
            <motion.article
              key={branch.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{
                duration: 0.65,
                delay: idx * 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group flex flex-col overflow-hidden rounded-sm border border-warm bg-surface transition-all duration-500 hover:border-warm-strong"
            >
              {/* Branch Ambiance Image */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-espresso">
                <Image
                  src={branch.image}
                  alt={branch.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-surface via-surface/35 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold">
                    {branch.district}
                  </p>
                  <h3 className="mt-1.5 font-serif text-3xl font-medium tracking-[0.02em] text-parchment sm:text-4xl">
                    {branch.name}{" "}
                    <span className="font-normal text-parchment/60">—</span>{" "}
                    <span className="italic text-parchment/90">
                      {branch.district}
                    </span>
                  </h3>
                </div>
              </div>

              {/* Branch Details */}
              <div className="flex flex-1 flex-col px-6 pb-8 pt-6 sm:px-8">
                <p className="text-sm leading-relaxed text-muted">
                  {branch.atmosphere}
                </p>

                <dl className="mt-6 space-y-3.5 border-t border-warm pt-6 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                    <div>
                      <dt className="sr-only">Address</dt>
                      <dd className="text-parchment/92">{branch.address}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                    <div>
                      <dt className="sr-only">Opening hours</dt>
                      <dd className="text-parchment/85">{branch.hours}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                    <div>
                      <dt className="sr-only">Phone</dt>
                      <dd>
                        <a
                          href={branch.phoneHref}
                          className="text-parchment/92 transition-colors hover:text-gold"
                        >
                          {branch.phone}
                        </a>
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Armchair className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                    <div>
                      <dt className="sr-only">Seating</dt>
                      <dd className="text-parchment/85">{branch.seating}</dd>
                    </div>
                  </div>
                </dl>

                {/* Helpful Parking Note */}
                <div className="mt-6 flex items-start gap-3 border-l-2 border-gold/60 bg-surface-elevated/80 px-4 py-3 text-xs leading-relaxed text-parchment/80">
                  <Car className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                  <span>{branch.note}</span>
                </div>

                {/* Branch Action Buttons */}
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => handleReserveClick(branch.id)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center rounded-sm bg-gold px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-espresso transition-all duration-300 hover:bg-gold-soft active:scale-[0.98]"
                  >
                    {branch.ctaLabel}
                  </button>
                  <a
                    href={branch.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-sm border border-warm-strong px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-parchment transition-all duration-300 hover:border-gold hover:bg-gold/10 hover:text-gold"
                  >
                    Google Maps
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
