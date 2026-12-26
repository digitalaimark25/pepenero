"use client";

import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { ExperienceStrip } from "@/components/ExperienceStrip";
import { MenuPreview } from "@/components/MenuPreview";
import { BranchesSection } from "@/components/BranchesSection";
import { ReservationSection } from "@/components/ReservationSection";
import type { BranchId } from "@/types/reservation";

interface PepeneroHomeProps {
  footer: React.ReactNode;
}

export function PepeneroHome({ footer }: PepeneroHomeProps) {
  const [selectedBranch, setSelectedBranch] = useState<BranchId>("korba");
  const [selectionNonce, setSelectionNonce] = useState(0);

  const handleBranchReserveClick = (branchId: BranchId) => {
    setSelectedBranch(branchId);
    setSelectionNonce((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-espresso text-parchment">
      <Navbar />
      <main>
        <Hero />
        <ExperienceStrip />
        <MenuPreview />
        <BranchesSection onSelectBranch={handleBranchReserveClick} />
        <ReservationSection
          selectedBranch={selectedBranch}
          onSelectBranch={setSelectedBranch}
          selectionNonce={selectionNonce}
        />
      </main>
      {footer}
    </div>
  );
}
