"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ReservationWidget } from "@/components/ReservationWidget";
import type { BranchId } from "@/types/reservation";

function parseBranchParam(value: string | null): BranchId | null {
  if (value === "korba" || value === "new_cairo") return value;
  if (value === "new-cairo") return "new_cairo";
  return null;
}

export function ReserveStandalone() {
  const searchParams = useSearchParams();
  const [selectedBranch, setSelectedBranch] = useState<BranchId>(
    () => parseBranchParam(searchParams.get("branch")) ?? "korba"
  );

  return (
    <ReservationWidget
      selectedBranch={selectedBranch}
      onSelectBranch={setSelectedBranch}
    />
  );
}
