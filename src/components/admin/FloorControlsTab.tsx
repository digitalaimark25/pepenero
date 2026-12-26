"use client";

import { useEffect, useState } from "react";
import {
  Ban,
  CheckCircle2,
  Loader2,
  Lock,
  Power,
  RotateCcw,
  Save,
  SlidersHorizontal,
} from "lucide-react";
import { BRANCH_LIST, getBranchConfig } from "@/config/branches";
import { formatTimeSlotLabel, generateTimeSlots } from "@/lib/availability";
import {
  subscribeSlotControl,
  updateSlotControlFields,
} from "@/lib/adminReservations";
import type { BranchId, SlotControl } from "@/types/reservation";

interface FloorControlsTabProps {
  branchId: BranchId;
  onChangeBranch: (branchId: BranchId) => void;
  lockBranch: boolean;
  date: string;
  onChangeDate: (date: string) => void;
  onToast: (message: string, tone?: "gold" | "error") => void;
}

const CAPACITY_PRESETS = [16, 20, 24, 30, 40] as const;

export function FloorControlsTab({
  branchId,
  onChangeBranch,
  lockBranch,
  date,
  onChangeDate,
  onToast,
}: FloorControlsTabProps) {
  const controlKey = `${branchId}_${date}`;
  const [controlState, setControlState] = useState<{
    key: string;
    data: SlotControl;
    error: string | null;
  }>({
    key: "",
    data: {
      bookedBySlot: {},
      blockedSlots: [],
      customCapacity: null,
      isClosedAllDay: false,
    },
    error: null,
  });

  const [capacityDraft, setCapacityDraft] = useState<string>("");
  const [busySlot, setBusySlot] = useState<string | null>(null);
  const [savingDay, setSavingDay] = useState(false);
  const [savingCap, setSavingCap] = useState(false);

  const branch = getBranchConfig(branchId);
  const isLoaded = controlState.key === controlKey;
  const control = isLoaded
    ? controlState.data
    : {
        bookedBySlot: {},
        blockedSlots: [],
        customCapacity: null,
        isClosedAllDay: false,
      };

  useEffect(() => {
    if (!date) return;
    const unsubscribe = subscribeSlotControl(
      branchId,
      date,
      (data) => {
        setControlState({ key: controlKey, data, error: null });
      },
      (message) => {
        setControlState({
          key: controlKey,
          data: {
            bookedBySlot: {},
            blockedSlots: [],
            customCapacity: null,
            isClosedAllDay: false,
          },
          error: message,
        });
      }
    );
    return unsubscribe;
  }, [branchId, date, controlKey]);

  const effectiveCapacity = control.customCapacity ?? branch.defaultSlotCapacity;
  const displayedCapacity =
    capacityDraft !== "" ? capacityDraft : String(effectiveCapacity);
  const slots = generateTimeSlots(
    branch.openingTime,
    branch.lastSeatingTime,
    branch.slotIntervalMinutes
  );

  const blockedSet = new Set(control.blockedSlots);
  const totalBlocked = control.blockedSlots.length;
  const totalBooked = Object.values(control.bookedBySlot).reduce(
    (sum, v) => sum + Math.max(0, Number(v) || 0),
    0
  );

  const handleToggleDayClosed = async () => {
    setSavingDay(true);
    try {
      const next = !control.isClosedAllDay;
      await updateSlotControlFields(branchId, date, { isClosedAllDay: next });
      onToast(
        next
          ? `${branch.name} closed for online bookings on ${date}.`
          : `${branch.name} reopened for online bookings on ${date}.`
      );
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : "Failed to update day status.",
        "error"
      );
    } finally {
      setSavingDay(false);
    }
  };

  const handleSaveCapacity = async (targetCapacity?: number) => {
    const parsed = targetCapacity ?? Number(displayedCapacity);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 200) {
      onToast("Enter a valid capacity between 0 and 200 guests.", "error");
      return;
    }

    setSavingCap(true);
    try {
      await updateSlotControlFields(branchId, date, {
        customCapacity:
          parsed === branch.defaultSlotCapacity ? null : Math.round(parsed),
      });
      setCapacityDraft("");
      onToast(`Slot capacity updated to ${Math.round(parsed)} guests for ${date}.`);
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : "Failed to save slot capacity.",
        "error"
      );
    } finally {
      setSavingCap(false);
    }
  };

  const handleToggleSlotBlock = async (timeSlot: string) => {
    setBusySlot(timeSlot);
    try {
      const isCurrentlyBlocked = blockedSet.has(timeSlot);
      const nextBlocked = isCurrentlyBlocked
        ? control.blockedSlots.filter((s) => s !== timeSlot)
        : [...control.blockedSlots, timeSlot].sort();

      await updateSlotControlFields(branchId, date, {
        blockedSlots: nextBlocked,
      });
      onToast(
        isCurrentlyBlocked
          ? `Unblocked ${formatTimeSlotLabel(timeSlot)} for online bookings.`
          : `Blocked ${formatTimeSlotLabel(timeSlot)} for online bookings.`
      );
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : "Failed to toggle slot.",
        "error"
      );
    } finally {
      setBusySlot(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Branch & Date Controls Header */}
      <div className="flex flex-col gap-4 rounded-sm border border-warm bg-surface p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          {lockBranch ? (
            <span className="inline-flex items-center gap-2 rounded-sm border border-gold/40 bg-gold/10 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              <Lock className="h-3.5 w-3.5" />
              {branch.displayName}
            </span>
          ) : (
            <div className="inline-flex rounded-sm border border-warm bg-espresso p-1">
              {BRANCH_LIST.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setCapacityDraft("");
                    onChangeBranch(b.id);
                  }}
                  className={`cursor-pointer rounded-sm px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
                    branchId === b.id
                      ? "bg-gold text-espresso"
                      : "text-muted hover:text-parchment"
                  }`}
                >
                  {b.name}
                </button>
              ))}
            </div>
          )}

          <input
            type="date"
            value={date}
            aria-label="Floor controls date"
            onChange={(e) => {
              setCapacityDraft("");
              onChangeDate(e.target.value);
            }}
            className="rounded-sm border border-warm bg-espresso px-3.5 py-2 text-xs text-parchment [color-scheme:dark] focus:border-gold focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-muted">
          <span>
            Active Covers:{" "}
            <strong className="text-parchment">{totalBooked}</strong>
          </span>
          <span>
            Slot Capacity:{" "}
            <strong className="text-gold">{effectiveCapacity}</strong>
          </span>
          <span>
            Blocked Slots:{" "}
            <strong className={totalBlocked > 0 ? "text-amber-300" : "text-parchment"}>
              {totalBlocked}
            </strong>
          </span>
        </div>
      </div>

      {/* Top 2 Control Cards */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Whole-Day Blackout Toggle */}
        <div
          className={`flex flex-col justify-between gap-5 rounded-sm border p-6 transition-colors ${
            control.isClosedAllDay
              ? "border-terracotta/70 bg-terracotta/12"
              : "border-warm bg-surface"
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">
                <Power className="h-3.5 w-3.5" />
                Day Availability
              </p>
              <h3 className="mt-2 font-serif text-2xl font-medium text-parchment">
                Close Online Bookings for Entire Day
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                Use for private buyouts, holidays, or maintenance. Existing
                reservations remain intact on the Live Floor tab.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={control.isClosedAllDay}
              disabled={savingDay}
              onClick={() => void handleToggleDayClosed()}
              className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                control.isClosedAllDay
                  ? "border-terracotta bg-terracotta"
                  : "border-warm-strong bg-espresso"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-parchment transition-transform ${
                  control.isClosedAllDay ? "translate-x-7" : "translate-x-1"
                }`}
              />
            </button>
          </div>
          <div className="flex items-center justify-between border-t border-warm pt-4 text-xs">
            <span
              className={`font-semibold uppercase tracking-[0.16em] ${
                control.isClosedAllDay ? "text-rose-300" : "text-emerald-300"
              }`}
            >
              {control.isClosedAllDay
                ? "Closed to Online Guests"
                : "Accepting Online Bookings"}
            </span>
            {savingDay && <Loader2 className="h-4 w-4 animate-spin text-gold" />}
          </div>
        </div>

        {/* Custom Guest Capacity Card */}
        <div className="flex flex-col justify-between gap-5 rounded-sm border border-warm bg-surface p-6">
          <div>
            <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              30-Minute Slot Capacity
            </p>
            <h3 className="mt-2 font-serif text-2xl font-medium text-parchment">
              Guests per Time Slot
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              Default is {branch.defaultSlotCapacity} guests per 30-min interval.
              Override for busy weekends, live music, or reduced kitchen staff.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {CAPACITY_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  disabled={savingCap}
                  onClick={() => void handleSaveCapacity(preset)}
                  className={`cursor-pointer rounded-sm border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    effectiveCapacity === preset
                      ? "border-gold bg-gold text-espresso"
                      : "border-warm bg-espresso/60 text-parchment/85 hover:border-gold/60"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-warm pt-4">
            <input
              type="number"
              min={0}
              max={200}
              aria-label="Custom guest capacity per slot"
              value={displayedCapacity}
              onChange={(e) => setCapacityDraft(e.target.value)}
              className="w-24 rounded-sm border border-warm bg-espresso px-3 py-2 text-sm text-parchment focus:border-gold focus:outline-none"
            />
            <button
              type="button"
              disabled={savingCap}
              onClick={() => void handleSaveCapacity()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-gold px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-espresso hover:bg-gold-soft disabled:opacity-60"
            >
              {savingCap ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              Apply
            </button>
            {control.customCapacity !== null && (
              <button
                type="button"
                disabled={savingCap}
                onClick={() => void handleSaveCapacity(branch.defaultSlotCapacity)}
                className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-muted hover:text-gold"
              >
                <RotateCcw className="h-3 w-3" />
                Reset ({branch.defaultSlotCapacity})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Time Slot Grid */}
      <div className="rounded-sm border border-warm bg-surface p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif text-2xl font-medium text-parchment">
              Slot Blackout Grid
            </h3>
            <p className="mt-0.5 text-xs text-muted">
              Tap any time slot to instantly block or unblock online bookings.
            </p>
          </div>
          {controlState.error && (
            <span className="text-xs text-rose-300">{controlState.error}</span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
          {slots.map((timeSlot) => {
            const booked = Math.max(0, Number(control.bookedBySlot[timeSlot] ?? 0));
            const isBlocked = blockedSet.has(timeSlot);
            const pct =
              effectiveCapacity > 0
                ? Math.min(100, Math.round((booked / effectiveCapacity) * 100))
                : 100;
            const isFull = booked >= effectiveCapacity;
            const isBusy = busySlot === timeSlot;

            return (
              <button
                key={timeSlot}
                type="button"
                disabled={isBusy}
                onClick={() => void handleToggleSlotBlock(timeSlot)}
                className={`group flex cursor-pointer flex-col rounded-sm border p-3.5 text-left transition-all duration-200 ${
                  isBlocked
                    ? "border-terracotta/70 bg-terracotta/14 hover:border-terracotta"
                    : isFull
                    ? "border-amber-400/50 bg-amber-500/10 hover:border-amber-300"
                    : "border-warm bg-espresso/60 hover:border-gold/70 hover:bg-surface-elevated"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-sm font-semibold text-parchment">
                    {formatTimeSlotLabel(timeSlot)}
                  </span>
                  {isBusy ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-gold" />
                  ) : isBlocked ? (
                    <Ban className="h-3.5 w-3.5 text-rose-300" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400/80" />
                  )}
                </div>

                <div className="mt-2.5 flex items-baseline justify-between text-xs">
                  <span
                    className={
                      isFull && !isBlocked
                        ? "font-semibold text-amber-300"
                        : "text-parchment/85"
                    }
                  >
                    {booked} / {effectiveCapacity}
                  </span>
                  <span
                    className={`text-[9px] font-semibold uppercase tracking-[0.16em] ${
                      isBlocked
                        ? "text-rose-300"
                        : isFull
                        ? "text-amber-300"
                        : "text-emerald-300/90"
                    }`}
                  >
                    {isBlocked ? "Blocked" : isFull ? "Full" : "Open"}
                  </span>
                </div>

                {/* Utilization Bar */}
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-surface-elevated">
                  <div
                    style={{ width: `${pct}%` }}
                    className={`h-full transition-all duration-300 ${
                      isBlocked
                        ? "bg-terracotta"
                        : isFull
                        ? "bg-amber-400"
                        : "bg-gold"
                    }`}
                  />
                </div>

                <span className="mt-2.5 text-[10px] font-medium uppercase tracking-[0.14em] text-muted transition-colors group-hover:text-parchment">
                  {isBlocked ? "Tap to Unblock" : "Tap to Block"}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
