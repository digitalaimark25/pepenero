"use client";

import { motion } from "framer-motion";
import { ReservationWidget } from "@/components/ReservationWidget";
import type { BranchId } from "@/types/reservation";

interface ReservationSectionProps {
  selectedBranch: BranchId;
  onSelectBranch: (branchId: BranchId) => void;
  selectionNonce?: number;
}

export function ReservationSection({
  selectedBranch,
  onSelectBranch,
  selectionNonce = 0,
}: ReservationSectionProps) {
  return (
    <section
      id="reserve"
      className="relative scroll-mt-20 border-t border-warm bg-[#12100E] py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="text-center"
          >
            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.32em] text-gold">
              Prenota un Tavolo
            </p>
            <h2 className="mb-5 font-serif text-4xl font-medium leading-[1.15] tracking-[0.02em] text-parchment sm:text-5xl">
              Reserve a Table
            </h2>
            <div
              aria-hidden="true"
              className="mx-auto mb-5 h-px w-16 bg-gold/50"
            />
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              Choose your preferred branch, party size, and seating window
              below. Live availability updates directly for Korba and New Cairo.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="mt-14"
          >
            <ReservationWidget
              key={selectionNonce}
              selectedBranch={selectedBranch}
              onSelectBranch={onSelectBranch}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
