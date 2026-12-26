"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  Loader2,
  Phone,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";
import {
  BRANCH_LIST,
  OCCASION_OPTIONS,
  getBranchConfig,
} from "@/config/branches";
import {
  formatTimeSlotLabel,
  generateTimeSlots,
  normalizeEgyptianPhone,
} from "@/lib/availability";
import { createStaffReservation } from "@/lib/adminReservations";
import type {
  BranchId,
  Occasion,
  Reservation,
  ReservationSource,
  ReservationStatus,
  SeatingZone,
} from "@/types/reservation";

interface ManualBookingModalProps {
  open: boolean;
  onClose: () => void;
  defaultBranchId: BranchId;
  lockBranch: boolean;
  defaultDate: string;
  onCreated: (reservation: Reservation) => void;
}

export function ManualBookingModal({
  open,
  onClose,
  defaultBranchId,
  lockBranch,
  defaultDate,
  onCreated,
}: ManualBookingModalProps) {
  const [branchId, setBranchId] = useState<BranchId>(defaultBranchId);
  const [date, setDate] = useState<string>(defaultDate);
  const [timeSlot, setTimeSlot] = useState<string>("20:00");
  const [guests, setGuests] = useState<number>(2);
  const [seatingZone, setSeatingZone] = useState<SeatingZone>("Indoor");
  const [source, setSource] =
    useState<Extract<ReservationSource, "phone" | "walk_in">>("phone");
  const [status, setStatus] =
    useState<Extract<ReservationStatus, "confirmed" | "seated">>("confirmed");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [occasion, setOccasion] = useState<Occasion>("None");
  const [notes, setNotes] = useState("");
  const [allowOverbook, setAllowOverbook] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const branch = getBranchConfig(branchId);
  const slotOptions = generateTimeSlots(
    branch.openingTime,
    branch.lastSeatingTime,
    branch.slotIntervalMinutes
  );

  const handleSourceChange = (nextSource: "phone" | "walk_in") => {
    setSource(nextSource);
    setStatus(nextSource === "walk_in" ? "seated" : "confirmed");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (customerName.trim().length < 2) {
      setError("Please enter the guest's name.");
      return;
    }

    let finalPhone = customerPhone.trim();
    if (finalPhone) {
      const normalized = normalizeEgyptianPhone(finalPhone);
      if (!normalized) {
        setError(
          "Please enter a valid 11-digit Egyptian mobile number (or leave blank for walk-ins)."
        );
        return;
      }
      finalPhone = normalized;
    } else if (source === "phone") {
      setError("Phone number is required for phone reservations.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await createStaffReservation({
        branchId,
        date,
        timeSlot,
        guests,
        seatingZone,
        customerName: customerName.trim(),
        customerPhone: finalPhone,
        occasion,
        notes: notes.trim(),
        source,
        status,
        allowOverbook,
      });
      onCreated(created);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create reservation. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="manual-booking-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-sm border border-warm-strong bg-surface shadow-[0_32px_90px_rgba(0,0,0,0.75)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-warm bg-surface-elevated/80 px-6 py-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">
                  Host Desk Entry
                </p>
                <h2
                  id="manual-booking-title"
                  className="font-serif text-2xl font-medium text-parchment"
                >
                  Add Phone / Walk-in Booking
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm border border-warm text-muted transition-colors hover:border-gold hover:text-gold"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <form
              onSubmit={handleSubmit}
              className="flex-1 space-y-5 overflow-y-auto px-6 py-6"
            >
              {/* Source & Default Status */}
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleSourceChange("phone")}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-sm border py-3 text-xs font-semibold uppercase tracking-[0.18em] transition-colors ${
                    source === "phone"
                      ? "border-gold bg-gold text-espresso"
                      : "border-warm bg-espresso/50 text-parchment/85 hover:border-warm-strong"
                  }`}
                >
                  <Phone className="h-3.5 w-3.5" />
                  Phone Call
                </button>
                <button
                  type="button"
                  onClick={() => handleSourceChange("walk_in")}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-sm border py-3 text-xs font-semibold uppercase tracking-[0.18em] transition-colors ${
                    source === "walk_in"
                      ? "border-gold bg-gold text-espresso"
                      : "border-warm bg-espresso/50 text-parchment/85 hover:border-warm-strong"
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Walk-in Guest
                </button>
              </div>

              {/* Branch + Status */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="manual-branch"
                    className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.22em] text-gold"
                  >
                    Branch
                  </label>
                  <select
                    id="manual-branch"
                    value={branchId}
                    disabled={lockBranch}
                    onChange={(e) => setBranchId(e.target.value as BranchId)}
                    className="w-full rounded-sm border border-warm bg-espresso px-3 py-2.5 text-sm text-parchment disabled:opacity-70 focus:border-gold focus:outline-none"
                  >
                    {BRANCH_LIST.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.displayName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="manual-status"
                    className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.22em] text-gold"
                  >
                    Initial Status
                  </label>
                  <select
                    id="manual-status"
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as "confirmed" | "seated")
                    }
                    className="w-full rounded-sm border border-warm bg-espresso px-3 py-2.5 text-sm text-parchment focus:border-gold focus:outline-none"
                  >
                    <option value="confirmed">Confirmed</option>
                    <option value="seated">Seated Now</option>
                  </select>
                </div>
              </div>

              {/* Date, Time, Guests */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="manual-date"
                    className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.22em] text-gold"
                  >
                    Date
                  </label>
                  <input
                    id="manual-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-sm border border-warm bg-espresso px-3 py-2.5 text-sm text-parchment [color-scheme:dark] focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="manual-time"
                    className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.22em] text-gold"
                  >
                    Time Slot
                  </label>
                  <select
                    id="manual-time"
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full rounded-sm border border-warm bg-espresso px-3 py-2.5 text-sm text-parchment focus:border-gold focus:outline-none"
                  >
                    {slotOptions.map((slot) => (
                      <option key={slot} value={slot}>
                        {formatTimeSlotLabel(slot)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="manual-guests"
                    className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.22em] text-gold"
                  >
                    Covers (Guests)
                  </label>
                  <input
                    id="manual-guests"
                    type="number"
                    min={1}
                    max={40}
                    value={guests}
                    onChange={(e) =>
                      setGuests(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="w-full rounded-sm border border-warm bg-espresso px-3 py-2.5 text-sm text-parchment focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              {/* Seating Zone */}
              <div>
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">
                  Seating Zone
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {branch.seatingZones.map((zone) => {
                    const active = seatingZone === zone.value;
                    return (
                      <button
                        key={zone.value}
                        type="button"
                        onClick={() => setSeatingZone(zone.value)}
                        className={`cursor-pointer rounded-sm border px-2 py-2.5 text-xs font-medium transition-colors ${
                          active
                            ? "border-gold bg-gold/15 text-gold"
                            : "border-warm bg-espresso/40 text-parchment/80 hover:border-warm-strong"
                        }`}
                      >
                        {zone.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Guest Name & Phone */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="manual-name"
                    className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.22em] text-gold"
                  >
                    Guest Name *
                  </label>
                  <input
                    id="manual-name"
                    type="text"
                    required
                    placeholder="Full name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full rounded-sm border border-warm bg-espresso px-3.5 py-2.5 text-sm text-parchment placeholder:text-muted/60 focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="manual-phone"
                    className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.22em] text-gold"
                  >
                    Mobile {source === "phone" ? "*" : "(Optional)"}
                  </label>
                  <input
                    id="manual-phone"
                    type="tel"
                    placeholder="010 1234 5678"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full rounded-sm border border-warm bg-espresso px-3.5 py-2.5 text-sm text-parchment placeholder:text-muted/60 focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              {/* Occasion */}
              <div>
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold">
                  Occasion
                </p>
                <div className="flex flex-wrap gap-2">
                  {OCCASION_OPTIONS.map((opt) => {
                    const active = occasion === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setOccasion(opt.value)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs transition-colors ${
                          active
                            ? "border-gold bg-gold font-semibold text-espresso"
                            : "border-warm bg-espresso/40 text-parchment/85 hover:border-warm-strong"
                        }`}
                      >
                        {opt.highlight && <Sparkles className="h-3 w-3" />}
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label
                  htmlFor="manual-notes"
                  className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.22em] text-gold"
                >
                  Notes
                </label>
                <textarea
                  id="manual-notes"
                  rows={2}
                  placeholder="Table preference, allergies, VIP note..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full resize-none rounded-sm border border-warm bg-espresso px-3.5 py-2.5 text-sm text-parchment placeholder:text-muted/60 focus:border-gold focus:outline-none"
                />
              </div>

              {/* Overbooking Override for Dinner Rush */}
              <label className="flex cursor-pointer items-center gap-2.5 rounded-sm border border-warm bg-surface-elevated/60 px-3.5 py-2.5 text-xs text-parchment/85">
                <input
                  type="checkbox"
                  checked={allowOverbook}
                  onChange={(e) => setAllowOverbook(e.target.checked)}
                  className="h-4 w-4 accent-[#C6A265]"
                />
                <span>Allow overbooking if slot is currently at capacity</span>
              </label>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-sm border border-terracotta/60 bg-terracotta/12 px-4 py-3 text-xs text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                  <span>{error}</span>
                </div>
              )}

              {/* Footer Actions */}
              <div className="flex items-center justify-end gap-3 border-t border-warm pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-sm border border-warm-strong px-5 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-parchment hover:border-gold hover:text-gold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-gold px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-espresso hover:bg-gold-soft disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Save Booking
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
