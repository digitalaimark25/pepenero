"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Armchair,
  Ban,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
  UserX,
  Users,
  X,
} from "lucide-react";
import {
  BRANCH_LIST,
  getBranchConfig,
  getZoneDisplayLabel,
} from "@/config/branches";
import { BRAND_MEDIA } from "@/config/media";
import {
  addDaysToDateKey,
  formatEgyptianPhone,
  formatReadableDate,
  formatTimeSlotLabel,
  getCairoNow,
} from "@/lib/availability";
import {
  subscribeReservationsByDate,
  updateReservationStatus,
} from "@/lib/adminReservations";
import { exportReservationsToExcel } from "@/lib/exportExcel";
import { signOutStaff } from "@/lib/staffAuth";
import { FloorControlsTab } from "@/components/admin/FloorControlsTab";
import { ManualBookingModal } from "@/components/admin/ManualBookingModal";
import { SettingsTab } from "@/components/admin/SettingsTab";
import type {
  BranchId,
  Reservation,
  ReservationSource,
  ReservationStatus,
} from "@/types/reservation";
import type { AdminBranchFilter, StaffProfile } from "@/types/staff";

interface AdminDashboardProps {
  profile: StaffProfile;
  onSignedOut: () => void;
}

type AdminTab = "live_floor" | "floor_controls" | "settings";
type StatusFilter = "all" | ReservationStatus;

const STATUS_CHIPS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "seated", label: "Seated" },
  { value: "completed", label: "Completed" },
  { value: "no_show", label: "No-Show" },
  { value: "cancelled", label: "Cancelled" },
];

const STATUS_BADGE_STYLES: Record<ReservationStatus, string> = {
  pending: "border-amber-400/50 bg-amber-500/15 text-amber-200",
  confirmed: "border-emerald-400/45 bg-emerald-500/15 text-emerald-200",
  seated: "border-gold/60 bg-gold/20 text-gold-soft",
  completed: "border-slate-400/35 bg-slate-500/15 text-slate-300",
  no_show: "border-rose-400/50 bg-rose-500/15 text-rose-200",
  cancelled: "border-parchment/20 bg-parchment/10 text-parchment/55",
};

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

const emptySubscribe = () => () => {};
const getServerCairoDate = () => "";
const getClientCairoDate = () => getCairoNow().date;

function buildHostWhatsAppHref(res: Reservation): string {
  const digits = res.customerPhone.replace(/\D/g, "");
  const intl = digits.startsWith("0") ? `2${digits}` : digits;
  const branch = getBranchConfig(res.branchId);
  const text = `Hello ${res.customerName}, this is Pepenero ${branch.name} regarding your reservation ${res.bookingCode} (${formatReadableDate(res.date)} at ${formatTimeSlotLabel(res.timeSlot)}).`;
  return `https://wa.me/${intl}?text=${encodeURIComponent(text)}`;
}

export function AdminDashboard({ profile, onSignedOut }: AdminDashboardProps) {
  const isOwner = profile.role === "owner" && profile.branchAccess === "all";
  const lockedBranch: BranchId =
    profile.branchAccess === "new_cairo" ? "new_cairo" : "korba";

  const cairoToday = useSyncExternalStore(
    emptySubscribe,
    getClientCairoDate,
    getServerCairoDate
  );

  const [pickedDate, setPickedDate] = useState<string>("");
  const selectedDate = pickedDate || cairoToday;

  const [activeTab, setActiveTab] = useState<AdminTab>("live_floor");
  const [branchFilter, setBranchFilter] = useState<AdminBranchFilter>(
    isOwner ? "all" : lockedBranch
  );
  const [controlsBranch, setControlsBranch] = useState<BranchId>(
    isOwner ? "korba" : lockedBranch
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [manualOpen, setManualOpen] = useState(false);
  const [manualSeed, setManualSeed] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const [toast, setToast] = useState<{
    id: number;
    message: string;
    tone: "gold" | "error";
  } | null>(null);

  const [streamState, setStreamState] = useState<{
    date: string;
    data: Reservation[];
    error: string | null;
  }>({ date: "", data: [], error: null });

  const showToast = useCallback(
    (message: string, tone: "gold" | "error" = "gold") => {
      const id = Date.now();
      setToast({ id, message, tone });
      setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 3600);
    },
    []
  );

  // Real-time Firestore subscription: single where("date", "==", selectedDate)
  useEffect(() => {
    if (!selectedDate) return;
    const unsubscribe = subscribeReservationsByDate(
      selectedDate,
      (list) => {
        setStreamState({ date: selectedDate, data: list, error: null });
      },
      (message) => {
        setStreamState({ date: selectedDate, data: [], error: message });
      }
    );
    return unsubscribe;
  }, [selectedDate]);

  const loadingList = Boolean(selectedDate) && streamState.date !== selectedDate;
  const allDayReservations = useMemo(
    () => (streamState.date === selectedDate ? streamState.data : []),
    [streamState.date, streamState.data, selectedDate]
  );
  const streamError =
    streamState.date === selectedDate ? streamState.error : null;

  // Enforce branch scope strictly for host accounts
  const branchScopedReservations = useMemo(() => {
    const activeFilter = isOwner ? branchFilter : lockedBranch;
    if (activeFilter === "all") return allDayReservations;
    return allDayReservations.filter((r) => r.branchId === activeFilter);
  }, [allDayReservations, branchFilter, isOwner, lockedBranch]);

  // KPI metrics for selected date & branch scope
  const kpis = useMemo(() => {
    const nonCancelled = branchScopedReservations.filter(
      (r) => r.status !== "cancelled"
    );
    return {
      totalBookings: nonCancelled.length,
      totalCovers: nonCancelled.reduce((sum, r) => sum + r.guests, 0),
      seated: branchScopedReservations
        .filter((r) => r.status === "seated")
        .reduce((sum, r) => sum + r.guests, 0),
      pending: branchScopedReservations.filter((r) => r.status === "pending")
        .length,
      noShows: branchScopedReservations.filter((r) => r.status === "no_show")
        .length,
    };
  }, [branchScopedReservations]);

  // Owner cross-branch summary cards
  const branchSummaries = useMemo(() => {
    return BRANCH_LIST.map((b) => {
      const subset = allDayReservations.filter((r) => r.branchId === b.id);
      const active = subset.filter((r) => r.status !== "cancelled");
      return {
        branch: b,
        bookings: active.length,
        covers: active.reduce((sum, r) => sum + r.guests, 0),
        pending: subset.filter((r) => r.status === "pending").length,
        seated: subset.filter((r) => r.status === "seated").length,
      };
    });
  }, [allDayReservations]);

  // Status counts for filter chips
  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      all: branchScopedReservations.length,
      pending: 0,
      confirmed: 0,
      seated: 0,
      completed: 0,
      no_show: 0,
      cancelled: 0,
    };
    for (const r of branchScopedReservations) {
      counts[r.status] += 1;
    }
    return counts;
  }, [branchScopedReservations]);

  // Final filtered list (status + search)
  const visibleReservations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return branchScopedReservations.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.customerName.toLowerCase().includes(q) ||
        r.customerPhone.toLowerCase().includes(q) ||
        r.bookingCode.toLowerCase().includes(q)
      );
    });
  }, [branchScopedReservations, statusFilter, searchQuery]);

  const handleStatusChange = async (
    res: Reservation,
    nextStatus: ReservationStatus
  ) => {
    setBusyId(res.id);
    try {
      const { seatsReleased } = await updateReservationStatus(res, nextStatus);
      if (seatsReleased > 0) {
        showToast(
          `${res.bookingCode} marked ${STATUS_LABELS[nextStatus]} — ${seatsReleased} ${
            seatsReleased === 1 ? "seat" : "seats"
          } returned to online availability.`
        );
      } else {
        showToast(
          `${res.bookingCode} updated to ${STATUS_LABELS[nextStatus]}.`
        );
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not update status.",
        "error"
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleExport = () => {
    if (!selectedDate) return;
    exportReservationsToExcel({
      reservations: branchScopedReservations,
      date: selectedDate,
      branchFilter: isOwner ? branchFilter : lockedBranch,
    });
    showToast(`Exported ${branchScopedReservations.length} bookings to Excel.`);
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOutStaff();
      onSignedOut();
    } finally {
      setSigningOut(false);
    }
  };

  const yesterday = cairoToday ? addDaysToDateKey(cairoToday, -1) : "";
  const tomorrow = cairoToday ? addDaysToDateKey(cairoToday, 1) : "";
  const defaultManualBranch: BranchId = isOwner
    ? branchFilter === "all"
      ? controlsBranch
      : branchFilter
    : lockedBranch;

  return (
    <div className="min-h-screen bg-espresso text-parchment">
      {/* Top Sticky Staff Header */}
      <header className="sticky top-0 z-40 border-b border-warm bg-espresso/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link href="/" aria-label="Pepenero Home" className="shrink-0 py-0.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={BRAND_MEDIA.logoLight}
                alt="Pepenero Ristorante Italiano"
                className="h-8 w-auto object-contain md:h-9"
              />
            </Link>
            <div className="hidden h-6 w-px bg-warm sm:block" />
            <div className="hidden sm:block">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
                {profile.role === "owner" ? "Owner Access" : "Host Desk"}
              </p>
              <p className="text-xs text-parchment/85">
                {isOwner
                  ? "All Branches"
                  : getBranchConfig(lockedBranch).displayName}
              </p>
            </div>
          </div>

          {/* Primary Action Controls */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => {
                setManualSeed((prev) => prev + 1);
                setManualOpen(true);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-gold px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-espresso transition-colors hover:bg-gold-soft sm:px-4"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Add Phone / Walk-in</span>
              <span className="sm:hidden">Add Booking</span>
            </button>

            <button
              type="button"
              onClick={handleExport}
              disabled={!selectedDate}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-warm-strong bg-surface px-3 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-parchment transition-colors hover:border-gold hover:text-gold disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Export Excel</span>
            </button>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              disabled={signingOut}
              aria-label="Sign out"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-warm px-3 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted transition-colors hover:border-terracotta hover:text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Sub-Bar: Main Tabs & Branch Scope */}
        <div className="border-t border-warm/70 bg-surface/70">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
            <nav aria-label="Dashboard sections" className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab("live_floor")}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-sm px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
                  activeTab === "live_floor"
                    ? "bg-gold/15 text-gold border border-gold/45"
                    : "border border-transparent text-muted hover:text-parchment"
                }`}
              >
                <UserCheck className="h-3.5 w-3.5" />
                Live Floor
              </button>
              <button
                type="button"
                onClick={() => {
                  if (isOwner && branchFilter !== "all") {
                    setControlsBranch(branchFilter);
                  }
                  setActiveTab("floor_controls");
                }}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-sm px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors sm:px-4 ${
                  activeTab === "floor_controls"
                    ? "bg-gold/15 text-gold border border-gold/45"
                    : "border border-transparent text-muted hover:text-parchment"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Floor Controls</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("settings")}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-sm px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors sm:px-4 ${
                  activeTab === "settings"
                    ? "bg-gold/15 text-gold border border-gold/45"
                    : "border border-transparent text-muted hover:text-parchment"
                }`}
              >
                <Settings className="h-3.5 w-3.5" />
                <span>Settings</span>
              </button>
            </nav>

            {/* Branch Filter (Owner) or Locked Badge (Host) */}
            {activeTab === "live_floor" &&
              (isOwner ? (
                <div className="inline-flex rounded-sm border border-warm bg-espresso p-0.5">
                  {(
                    [
                      { value: "all", label: "All Branches" },
                      { value: "korba", label: "Korba" },
                      { value: "new_cairo", label: "New Cairo" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setBranchFilter(opt.value)}
                      className={`cursor-pointer rounded-sm px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                        branchFilter === opt.value
                          ? "bg-gold text-espresso"
                          : "text-muted hover:text-parchment"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-sm border border-gold/35 bg-gold/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                  <Lock className="h-3 w-3" />
                  {getBranchConfig(lockedBranch).name} Only
                </span>
              ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {activeTab === "settings" ? (
          <SettingsTab profile={profile} onToast={showToast} />
        ) : activeTab === "floor_controls" ? (
          <FloorControlsTab
            branchId={isOwner ? controlsBranch : lockedBranch}
            onChangeBranch={setControlsBranch}
            lockBranch={!isOwner}
            date={selectedDate}
            onChangeDate={setPickedDate}
            onToast={showToast}
          />
        ) : (
          <div className="space-y-6">
            {/* Cross-Branch Overview for Owner when viewing All Branches */}
            {isOwner && branchFilter === "all" && (
              <div className="grid gap-4 sm:grid-cols-2">
                {branchSummaries.map(({ branch, bookings, covers, pending, seated }) => (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => setBranchFilter(branch.id)}
                    className="flex cursor-pointer items-center justify-between rounded-sm border border-warm bg-surface px-5 py-4 text-left transition-colors hover:border-gold/60"
                  >
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
                        {branch.district}
                      </p>
                      <h2 className="mt-0.5 font-serif text-2xl font-medium text-parchment">
                        {branch.name}
                      </h2>
                    </div>
                    <div className="flex items-center gap-5 text-right text-xs">
                      <div>
                        <p className="font-serif text-xl font-semibold text-parchment">
                          {bookings}
                        </p>
                        <p className="text-[10px] uppercase tracking-[0.14em] text-muted">
                          Bookings
                        </p>
                      </div>
                      <div>
                        <p className="font-serif text-xl font-semibold text-gold">
                          {covers}
                        </p>
                        <p className="text-[10px] uppercase tracking-[0.14em] text-muted">
                          Covers
                        </p>
                      </div>
                      <div className="hidden sm:block">
                        <p className="font-serif text-xl font-semibold text-amber-300">
                          {pending}
                        </p>
                        <p className="text-[10px] uppercase tracking-[0.14em] text-muted">
                          Pending
                        </p>
                      </div>
                      <div className="hidden sm:block">
                        <p className="font-serif text-xl font-semibold text-emerald-300">
                          {seated}
                        </p>
                        <p className="text-[10px] uppercase tracking-[0.14em] text-muted">
                          Seated
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* KPI Strip */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
              {[
                { label: "Total Bookings", value: kpis.totalBookings, accent: "text-parchment" },
                { label: "Total Covers", value: kpis.totalCovers, accent: "text-gold" },
                { label: "Currently Seated", value: kpis.seated, accent: "text-emerald-300" },
                { label: "Pending", value: kpis.pending, accent: "text-amber-300" },
                { label: "No-Shows", value: kpis.noShows, accent: "text-rose-300" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-sm border border-warm bg-surface px-4 py-4 sm:px-5"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
                    {stat.label}
                  </p>
                  <p className={`mt-1.5 font-serif text-3xl font-semibold ${stat.accent}`}>
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Date Navigator + Search */}
            <div className="flex flex-col gap-3 rounded-sm border border-warm bg-surface p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { label: "Yesterday", date: yesterday },
                  { label: "Today", date: cairoToday },
                  { label: "Tomorrow", date: tomorrow },
                ].map((opt) => {
                  const active = Boolean(opt.date && selectedDate === opt.date);
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      disabled={!opt.date}
                      onClick={() => opt.date && setPickedDate(opt.date)}
                      className={`cursor-pointer rounded-sm border px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                        active
                          ? "border-gold bg-gold text-espresso"
                          : "border-warm bg-espresso/60 text-parchment/85 hover:border-warm-strong"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
                <div className="relative flex items-center">
                  <Calendar className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-gold/80" />
                  <input
                    type="date"
                    aria-label="Select reservation date"
                    value={selectedDate}
                    onChange={(e) => setPickedDate(e.target.value)}
                    className="rounded-sm border border-warm bg-espresso py-2 pl-9 pr-3 text-xs text-parchment [color-scheme:dark] focus:border-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="relative w-full lg:max-w-sm">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="search"
                  placeholder="Search name, phone, or booking code..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-sm border border-warm bg-espresso py-2.5 pl-10 pr-4 text-xs text-parchment placeholder:text-muted/65 focus:border-gold focus:outline-none sm:text-sm"
                />
              </div>
            </div>

            {/* Status Filter Chips */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {STATUS_CHIPS.map((chip) => {
                const active = statusFilter === chip.value;
                return (
                  <button
                    key={chip.value}
                    type="button"
                    onClick={() => setStatusFilter(chip.value)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-sm border px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                      active
                        ? "border-gold bg-gold/15 text-gold"
                        : "border-warm bg-surface text-muted hover:border-warm-strong hover:text-parchment"
                    }`}
                  >
                    <span>{chip.label}</span>
                    <span
                      className={`rounded-sm px-1.5 py-0.5 text-[10px] ${
                        active
                          ? "bg-gold/25 text-gold-soft"
                          : "bg-espresso text-muted"
                      }`}
                    >
                      {statusCounts[chip.value]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Reservations Feed */}
            {streamError ? (
              <div className="flex flex-col items-center gap-2 rounded-sm border border-terracotta/60 bg-terracotta/12 px-6 py-10 text-center">
                <AlertCircle className="h-5 w-5 text-rose-300" />
                <p className="text-sm text-parchment">{streamError}</p>
              </div>
            ) : loadingList ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-28 animate-pulse rounded-sm border border-warm bg-surface"
                  />
                ))}
              </div>
            ) : visibleReservations.length === 0 ? (
              <div className="rounded-sm border border-warm bg-surface px-6 py-16 text-center">
                <Clock className="mx-auto h-7 w-7 text-gold/60" />
                <p className="mt-4 font-serif text-2xl text-parchment">
                  No reservations match this view
                </p>
                <p className="mt-1.5 text-xs text-muted">
                  {selectedDate ? formatReadableDate(selectedDate) : ""} · Adjust
                  your filters or log a phone/walk-in booking above.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {visibleReservations.map((res) => {
                  const resBranch = getBranchConfig(res.branchId);
                  const zoneLabel = getZoneDisplayLabel(res.branchId, res.seatingZone);
                  const isBusy = busyId === res.id;
                  const isCheeseWheel = res.occasion === "Cheese Wheel Experience";

                  return (
                    <article
                      key={res.id}
                      className={`flex flex-col gap-5 rounded-sm border bg-surface p-5 transition-colors sm:p-6 lg:flex-row lg:items-center lg:justify-between ${
                        res.status === "pending"
                          ? "border-amber-400/40"
                          : res.status === "seated"
                          ? "border-gold/45"
                          : "border-warm"
                      }`}
                    >
                      {/* Left: Time, Guest, Badges */}
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-5">
                        {/* Time Column */}
                        <div className="flex shrink-0 items-baseline justify-between gap-3 sm:w-28 sm:flex-col sm:items-start sm:gap-1">
                          <p className="font-serif text-2xl font-semibold leading-none text-gold">
                            {formatTimeSlotLabel(res.timeSlot)}
                          </p>
                          <p className="font-mono text-[11px] text-muted">
                            {res.bookingCode}
                          </p>
                          {isOwner && branchFilter === "all" && (
                            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-parchment/75">
                              {resBranch.name}
                            </span>
                          )}
                        </div>

                        {/* Details Column */}
                        <div className="min-w-0 flex-1 space-y-2.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-semibold text-parchment sm:text-lg">
                              {res.customerName}
                            </h3>
                            <span
                              className={`inline-flex items-center rounded-sm border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${STATUS_BADGE_STYLES[res.status]}`}
                            >
                              {STATUS_LABELS[res.status]}
                            </span>
                            <span className="inline-flex items-center rounded-sm border border-warm bg-espresso px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
                              {SOURCE_LABELS[res.source]}
                            </span>
                            {res.isDemo && (
                              <span className="inline-flex items-center rounded-sm border border-gold/35 bg-gold/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold">
                                Demo
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="inline-flex items-center gap-1.5 rounded-sm bg-surface-elevated px-2.5 py-1 font-medium text-parchment">
                              <Users className="h-3.5 w-3.5 text-gold" />
                              {res.guests} {res.guests === 1 ? "Guest" : "Guests"}
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-sm bg-surface-elevated px-2.5 py-1 text-parchment/85">
                              <Armchair className="h-3.5 w-3.5 text-gold/80" />
                              {zoneLabel}
                            </span>
                            {res.occasion !== "None" && (
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 font-medium ${
                                  isCheeseWheel
                                    ? "border border-gold/45 bg-gold/15 text-gold-soft"
                                    : "bg-surface-elevated text-parchment/85"
                                }`}
                              >
                                <Sparkles className="h-3.5 w-3.5 text-gold" />
                                {res.occasion}
                              </span>
                            )}
                          </div>

                          {/* Contact Actions */}
                          {res.customerPhone && (
                            <div className="flex flex-wrap items-center gap-3 text-xs">
                              <a
                                href={`tel:${res.customerPhone}`}
                                className="inline-flex items-center gap-1.5 text-parchment/90 transition-colors hover:text-gold"
                              >
                                <Phone className="h-3.5 w-3.5 text-gold/80" />
                                {formatEgyptianPhone(res.customerPhone)}
                              </a>
                              <a
                                href={buildHostWhatsAppHref(res)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-emerald-300/90 transition-colors hover:text-emerald-200"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                                WhatsApp
                              </a>
                            </div>
                          )}

                          {res.notes && (
                            <p className="border-l-2 border-gold/40 pl-3 text-xs leading-relaxed text-muted">
                              {res.notes}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right: One-Tap Workflow Actions */}
                      <div className="flex flex-wrap items-center gap-2 border-t border-warm pt-3 lg:shrink-0 lg:border-t-0 lg:pt-0">
                        {isBusy && (
                          <Loader2 className="h-4 w-4 animate-spin text-gold" />
                        )}

                        {res.status === "pending" && (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void handleStatusChange(res, "confirmed")
                              }
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-emerald-600 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-emerald-500 disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Confirm
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void handleStatusChange(res, "cancelled")
                              }
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-rose-400/45 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-rose-200 hover:bg-rose-500/20 disabled:opacity-50"
                            >
                              <Ban className="h-3.5 w-3.5" />
                              Cancel
                            </button>
                          </>
                        )}

                        {res.status === "confirmed" && (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void handleStatusChange(res, "seated")
                              }
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-gold px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-espresso hover:bg-gold-soft disabled:opacity-50"
                            >
                              <UserCheck className="h-3.5 w-3.5" />
                              Seat Guest
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void handleStatusChange(res, "no_show")
                              }
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-amber-400/45 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-amber-200 hover:bg-amber-500/20 disabled:opacity-50"
                            >
                              <UserX className="h-3.5 w-3.5" />
                              No-Show
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void handleStatusChange(res, "cancelled")
                              }
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-rose-400/40 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-rose-200 hover:bg-rose-500/20 disabled:opacity-50"
                            >
                              <Ban className="h-3.5 w-3.5" />
                              Cancel
                            </button>
                          </>
                        )}

                        {res.status === "seated" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              void handleStatusChange(res, "completed")
                            }
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-gold/55 bg-gold/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-gold-soft hover:bg-gold/25 disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Complete
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Manual Phone / Walk-in Booking Modal */}
      <ManualBookingModal
        key={manualSeed}
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        defaultBranchId={defaultManualBranch}
        lockBranch={!isOwner}
        defaultDate={selectedDate}
        onCreated={(created) => {
          showToast(
            `Logged ${created.bookingCode} for ${created.customerName} (${formatTimeSlotLabel(
              created.timeSlot
            )}).`
          );
        }}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-sm border px-4 py-3 text-xs shadow-[0_18px_50px_rgba(0,0,0,0.65)] ${
              toast.tone === "error"
                ? "border-terracotta bg-[#241311] text-rose-200"
                : "border-gold/50 bg-surface-elevated text-parchment"
            }`}
          >
            {toast.tone === "error" ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-gold" />
            )}
            <span className="leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="ml-1 cursor-pointer text-muted hover:text-parchment"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
