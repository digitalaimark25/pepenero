import type { BranchId } from "@/types/reservation";

export type StaffRole = "owner" | "host";

export type BranchAccess = "all" | BranchId;

export type AdminBranchFilter = "all" | BranchId;

export interface StaffProfile {
  email: string;
  role: StaffRole;
  branchAccess: BranchAccess;
  displayName: string;
  /** True when resolved from fallback map rather than Firestore staffUsers/{email} */
  fromFallback: boolean;
}
