import * as XLSX from "xlsx";
import { getBranchConfig, getZoneDisplayLabel } from "@/config/branches";
import { formatTimeSlotLabel } from "@/lib/availability";
import type { Reservation, ReservationSource, ReservationStatus } from "@/types/reservation";
import type { AdminBranchFilter } from "@/types/staff";

const STATUS_LABELS: Record<ReservationStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  seated: "Seated",
  completed: "Completed",
  no_show: "No-Show",
  cancelled: "Cancelled",
};

const SOURCE_LABELS: Record<ReservationSource, string> = {
  web: "Web",
  phone: "Phone",
  walk_in: "Walk-in",
};

/**
 * Generates and triggers download of a neatly formatted `.xlsx` sheet
 * (e.g., `Pepenero_Korba_2026-12-26.xlsx`) for host-stand backup.
 */
export function exportReservationsToExcel(params: {
  reservations: Reservation[];
  date: string;
  branchFilter: AdminBranchFilter;
}): void {
  const { reservations, date, branchFilter } = params;

  const branchSlug =
    branchFilter === "all"
      ? "AllBranches"
      : branchFilter === "korba"
      ? "Korba"
      : "NewCairo";

  const rows = reservations.map((res) => {
    const branch = getBranchConfig(res.branchId);
    return {
      "Booking Code": res.bookingCode,
      Branch: branch.name,
      Time: formatTimeSlotLabel(res.timeSlot),
      "Guest Name": res.customerName,
      Phone: res.customerPhone || "—",
      Covers: res.guests,
      "Seating Zone": getZoneDisplayLabel(res.branchId, res.seatingZone),
      Occasion: res.occasion === "None" ? "—" : res.occasion,
      Notes: res.notes || "",
      Status: STATUS_LABELS[res.status],
      Source: SOURCE_LABELS[res.source],
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(rows, {
    header: [
      "Booking Code",
      "Branch",
      "Time",
      "Guest Name",
      "Phone",
      "Covers",
      "Seating Zone",
      "Occasion",
      "Notes",
      "Status",
      "Source",
    ],
  });

  worksheet["!cols"] = [
    { wch: 15 }, // Booking Code
    { wch: 12 }, // Branch
    { wch: 11 }, // Time
    { wch: 24 }, // Guest Name
    { wch: 15 }, // Phone
    { wch: 8 },  // Covers
    { wch: 17 }, // Seating Zone
    { wch: 24 }, // Occasion
    { wch: 32 }, // Notes
    { wch: 13 }, // Status
    { wch: 10 }, // Source
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, `${branchSlug}_${date}`.slice(0, 31));
  XLSX.writeFile(workbook, `Pepenero_${branchSlug}_${date}.xlsx`);
}
