"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import {
  AlertCircle,
  Armchair,
  Calendar,
  CalendarPlus,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Info,
  Loader2,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Users,
} from "lucide-react";
import {
  BRANCH_LIST,
  GRACE_PERIOD_MINUTES,
  OCCASION_OPTIONS,
  getBranchConfig,
  getZoneDisplayLabel,
} from "@/config/branches";
import { BRAND_MEDIA } from "@/config/media";
import {
  buildWhatsAppUrl,
  downloadIcsFile,
  formatEgyptianPhone,
  formatReadableDate,
  formatTimeSlotLabel,
  getCairoNow,
  getQuickDates,
  normalizeEgyptianPhone,
} from "@/lib/availability";
import {
  ReservationError,
  createReservation,
  fetchDayAvailability,
} from "@/lib/reservations";
import type {
  BranchId,
  DayAvailability,
  Occasion,
  Reservation,
  SeatingZone,
  TimeSlotAvailability,
} from "@/types/reservation";

interface ReservationWidgetProps {
  selectedBranch: BranchId;
  onSelectBranch: (branchId: BranchId) => void;
}

type BookingStep = 1 | 2 | 3;

const PARTY_PILLS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

const STEP_META: { step: BookingStep; title: string; short: string }[] = [
  { step: 1, title: "Branch & Seating", short: "Branch" },
  { step: 2, title: "Date & Time", short: "Time" },
  { step: 3, title: "Guest Details", short: "Details" },
];

const emptySubscribe = () => () => {};
const getServerCairoDate = () => "";
const getClientCairoDate = () => getCairoNow().date;

export function ReservationWidget({
  selectedBranch,
  onSelectBranch,
}: ReservationWidgetProps) {
  const [step, setStep] = useState<BookingStep>(1);
  const [isLargeGroup, setIsLargeGroup] = useState(false);
  const [guests, setGuests] = useState<number>(2);
  const [seatingZone, setSeatingZone] = useState<SeatingZone>("Indoor");

  // Hydration-safe Cairo local date via useSyncExternalStore
  const cairoToday = useSyncExternalStore(
    emptySubscribe,
    getClientCairoDate,
    getServerCairoDate
  );
  const [pickedDate, setPickedDate] = useState<string>("");
  const selectedDate = pickedDate || cairoToday;
  const [selectedSlot, setSelectedSlot] = useState<string>("");

  // Availability state keyed by branch + date + guests to prevent stale flashes
  const [availabilityState, setAvailabilityState] = useState<{
    key: string;
    data: DayAvailability | null;
    error: string | null;
  }>({ key: "", data: null, error: null });
  const [refreshTick, setRefreshTick] = useState(0);

  // Guest details state
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [occasion, setOccasion] = useState<Occasion>("None");
  const [notes, setNotes] = useState("");
  const [formErrors, setFormErrors] = useState<{
    name?: string;
    phone?: string;
  }>({});

  // Submission & confirmation state
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedReservation, setConfirmedReservation] =
    useState<Reservation | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const dateInputRef = useRef<HTMLInputElement | null>(null);

  const branch = getBranchConfig(selectedBranch);
  const requestKey = selectedDate
    ? `${selectedBranch}|${selectedDate}|${guests}|${refreshTick}`
    : "";
  const availability =
    availabilityState.key === requestKey ? availabilityState.data : null;
  const slotsError =
    availabilityState.key === requestKey ? availabilityState.error : null;
  const loadingSlots = Boolean(requestKey) && availabilityState.key !== requestKey;

  const quickDates = useMemo(
    () => (cairoToday ? getQuickDates(14, cairoToday) : []),
    [cairoToday]
  );

  useEffect(() => {
    if (!requestKey || !selectedDate) return;
    let active = true;

    fetchDayAvailability({
      branchId: selectedBranch,
      date: selectedDate,
      guests,
    })
      .then((result) => {
        if (!active) return;
        setAvailabilityState({ key: requestKey, data: result, error: null });
        setSelectedSlot((prev) => {
          if (!prev) return "";
          const match = result.slots.find((s) => s.timeSlot === prev);
          return match && match.selectable ? prev : "";
        });
      })
      .catch(() => {
        if (!active) return;
        setAvailabilityState({
          key: requestKey,
          data: null,
          error: `Unable to load live availability right now. Please retry or call ${branch.name} at ${branch.phone}.`,
        });
      });

    return () => {
      active = false;
    };
  }, [requestKey, selectedBranch, selectedDate, guests, branch.name, branch.phone]);

  const loadAvailability = useCallback(() => {
    setRefreshTick((prev) => prev + 1);
  }, []);

  const handleBranchChange = (nextBranch: BranchId) => {
    if (nextBranch === selectedBranch) return;
    onSelectBranch(nextBranch);
    setSelectedSlot("");
    setSubmitError(null);
  };

  const handleSelectPartyPill = (count: number) => {
    setIsLargeGroup(false);
    setGuests(count);
    setSubmitError(null);
  };

  const handleSelectLargeGroup = () => {
    setIsLargeGroup(true);
    setGuests((prev) => (prev >= 11 ? prev : 12));
    setSubmitError(null);
  };

  const handleDateChange = (nextDate: string) => {
    if (!nextDate || (cairoToday && nextDate < cairoToday)) return;
    setPickedDate(nextDate);
    setSelectedSlot("");
    setSubmitError(null);
  };

  const handleToggleCheeseWheel = () => {
    setOccasion((prev) =>
      prev === "Cheese Wheel Experience" ? "None" : "Cheese Wheel Experience"
    );
  };

  const validateGuestForm = (): string | null => {
    const errors: { name?: string; phone?: string } = {};
    const trimmedName = customerName.trim();
    if (trimmedName.length < 2) {
      errors.name = "Please enter your full name.";
    }
    const normalizedPhone = normalizeEgyptianPhone(customerPhone);
    if (!normalizedPhone) {
      errors.phone =
        "Enter a valid 11-digit Egyptian mobile number (010, 011, 012, or 015).";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0 ? normalizedPhone : null;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    if (!selectedDate || !selectedSlot) {
      setStep(2);
      return;
    }

    const normalizedPhone = validateGuestForm();
    if (!normalizedPhone) return;

    setSubmitting(true);
    try {
      const created = await createReservation({
        branchId: selectedBranch,
        date: selectedDate,
        timeSlot: selectedSlot,
        guests,
        seatingZone,
        customerName: customerName.trim(),
        customerPhone: normalizedPhone,
        occasion,
        notes: notes.trim(),
      });
      setConfirmedReservation(created);
    } catch (error) {
      if (error instanceof ReservationError) {
        setSubmitError(error.message);
        if (
          error.code === "SLOT_FULL" ||
          error.code === "SLOT_BLOCKED" ||
          error.code === "SLOT_CLOSED"
        ) {
          void loadAvailability();
          setSelectedSlot("");
        }
      } else {
        setSubmitError(
          `Something went wrong. Please try again or call ${branch.name} at ${branch.phone}.`
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleBookAnother = () => {
    setConfirmedReservation(null);
    setSelectedSlot("");
    setNotes("");
    setOccasion("None");
    setFormErrors({});
    setSubmitError(null);
    setStep(1);
    void loadAvailability();
  };

  const getSlotHint = (slot: TimeSlotAvailability): string => {
    switch (slot.status) {
      case "few_left":
        return `${slot.remaining} left`;
      case "full":
        return "Full";
      case "blocked":
        return "Unavailable";
      case "closed":
        return "Closed";
      case "past":
        return "Passed";
      default:
        return "Available";
    }
  };

  const zoneLabel = getZoneDisplayLabel(selectedBranch, seatingZone);

  // =========================================================================
  // CONFIRMATION DIGITAL PASS
  // =========================================================================
  if (confirmedReservation) {
    const confirmedBranch = getBranchConfig(confirmedReservation.branchId);
    const confirmedZone = getZoneDisplayLabel(
      confirmedReservation.branchId,
      confirmedReservation.seatingZone
    );
    const whatsAppUrl = buildWhatsAppUrl(confirmedReservation);

    return (
      <motion.div
        key="digital-pass"
        initial={{ opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-2xl overflow-hidden rounded-sm border border-gold/45 bg-surface shadow-[0_32px_90px_rgba(0,0,0,0.65)]"
      >
        {/* Top Banner */}
        <div className="border-b border-warm bg-gradient-to-b from-surface-elevated to-surface px-6 py-8 text-center sm:px-10">
          <Image
            src={BRAND_MEDIA.logoLight}
            alt="Pepenero Ristorante Italiano"
            width={154}
            height={53}
            className="mx-auto h-9 w-auto"
          />
          <div className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">
            <Check className="h-3.5 w-3.5" />
            Reservation Received
          </div>
          <h3 className="mt-4 font-serif text-3xl font-medium text-parchment sm:text-4xl">
            Ci Vediamo a Tavola
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">
            We look forward to welcoming you,{" "}
            <span className="text-parchment">
              {confirmedReservation.customerName}
            </span>
            . Please present this pass on arrival.
          </p>
        </div>

        {/* Perforated Ticket Divider */}
        <div className="relative flex items-center bg-surface px-2">
          <span
            aria-hidden="true"
            className="-ml-5 h-6 w-6 rounded-full border-r border-gold/40 bg-[#12100E]"
          />
          <div className="mx-3 flex-1 border-t border-dashed border-gold/35" />
          <span
            aria-hidden="true"
            className="-mr-5 h-6 w-6 rounded-full border-l border-gold/40 bg-[#12100E]"
          />
        </div>

        {/* Code + Scannable QR */}
        <div className="grid gap-8 px-6 py-8 sm:grid-cols-12 sm:items-center sm:px-10">
          <div className="flex flex-col items-center sm:col-span-5">
            <div className="rounded-sm border border-gold/40 bg-parchment p-3.5 shadow-[0_12px_32px_rgba(0,0,0,0.35)]">
              <QRCodeSVG
                value={confirmedReservation.bookingCode}
                size={136}
                bgColor="#F4EFE6"
                fgColor="#161412"
                level="M"
              />
            </div>
            <p className="mt-2.5 text-[10px] uppercase tracking-[0.22em] text-muted">
              Scan at Host Stand
            </p>
          </div>

          <div className="sm:col-span-7">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold">
              Booking Reference
            </p>
            <div className="mt-1.5 flex items-center gap-3">
              <p className="font-serif text-3xl font-semibold tracking-[0.12em] text-parchment sm:text-[2.1rem]">
                {confirmedReservation.bookingCode}
              </p>
              <button
                type="button"
                onClick={() =>
                  void handleCopyCode(confirmedReservation.bookingCode)
                }
                aria-label="Copy booking code"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm border border-warm text-muted transition-colors hover:border-gold hover:text-gold"
              >
                {copiedCode ? (
                  <Check className="h-3.5 w-3.5 text-gold" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-x-5 gap-y-4 border-t border-warm pt-5 text-xs">
              <div>
                <dt className="uppercase tracking-[0.2em] text-muted">Branch</dt>
                <dd className="mt-1 font-medium text-parchment">
                  {confirmedBranch.name}
                  <span className="block font-normal text-muted">
                    {confirmedBranch.district}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="uppercase tracking-[0.2em] text-muted">
                  Guests &amp; Zone
                </dt>
                <dd className="mt-1 font-medium text-parchment">
                  {confirmedReservation.guests}{" "}
                  {confirmedReservation.guests === 1 ? "Guest" : "Guests"}
                  <span className="block font-normal text-muted">
                    {confirmedZone}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="uppercase tracking-[0.2em] text-muted">Date</dt>
                <dd className="mt-1 font-medium text-parchment">
                  {formatReadableDate(confirmedReservation.date)}
                </dd>
              </div>
              <div>
                <dt className="uppercase tracking-[0.2em] text-muted">Time</dt>
                <dd className="mt-1 font-medium text-gold">
                  {formatTimeSlotLabel(confirmedReservation.timeSlot)}
                </dd>
              </div>
              {confirmedReservation.occasion !== "None" && (
                <div className="col-span-2">
                  <dt className="uppercase tracking-[0.2em] text-muted">
                    Occasion
                  </dt>
                  <dd className="mt-1 inline-flex items-center gap-1.5 font-medium text-gold-soft">
                    <Sparkles className="h-3.5 w-3.5" />
                    {confirmedReservation.occasion}
                  </dd>
                </div>
              )}
              {confirmedReservation.notes && (
                <div className="col-span-2">
                  <dt className="uppercase tracking-[0.2em] text-muted">Notes</dt>
                  <dd className="mt-1 text-parchment/85">
                    {confirmedReservation.notes}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        {/* Policy Strip */}
        <div className="flex items-start gap-2.5 border-y border-warm bg-surface-elevated/60 px-6 py-3.5 text-xs text-parchment/80 sm:px-10">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
          <span>
            Tables are held for a {GRACE_PERIOD_MINUTES}-minute grace period.{" "}
            {confirmedBranch.parkingNote}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3 px-6 py-6 sm:flex-row sm:px-10">
          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm bg-gold px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-espresso transition-colors hover:bg-gold-soft"
          >
            <MessageCircle className="h-4 w-4" />
            Send via WhatsApp / Running Late
          </a>
          <button
            type="button"
            onClick={() => downloadIcsFile(confirmedReservation)}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-sm border border-warm-strong px-5 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-parchment transition-colors hover:border-gold hover:bg-gold/10 hover:text-gold"
          >
            <CalendarPlus className="h-4 w-4" />
            Add to Calendar (.ics)
          </button>
        </div>

        <div className="border-t border-warm px-6 py-4 text-center sm:px-10">
          <button
            type="button"
            onClick={handleBookAnother}
            className="inline-flex cursor-pointer items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-muted transition-colors hover:text-gold"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Book Another Table
          </button>
        </div>
      </motion.div>
    );
  }

  // =========================================================================
  // 3-STEP BOOKING WIDGET
  // =========================================================================
  return (
    <div className="overflow-hidden rounded-sm border border-warm-strong bg-surface shadow-[0_30px_90px_rgba(0,0,0,0.5)]">
      {/* Progress Header */}
      <div className="border-b border-warm bg-surface-elevated/70 px-5 py-4 sm:px-9 sm:py-5">
        <div className="flex items-center justify-between gap-2">
          {STEP_META.map((item, idx) => {
            const isActive = step === item.step;
            const isComplete = step > item.step;
            const canJumpBack = item.step < step;
            return (
              <div
                key={item.step}
                className="flex flex-1 items-center gap-2 sm:gap-3"
              >
                <button
                  type="button"
                  disabled={!canJumpBack}
                  onClick={() => canJumpBack && setStep(item.step)}
                  className={`flex items-center gap-2.5 text-left transition-colors ${
                    canJumpBack ? "cursor-pointer" : "cursor-default"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold transition-all duration-300 ${
                      isActive
                        ? "border-gold bg-gold text-espresso"
                        : isComplete
                        ? "border-gold/70 bg-gold/15 text-gold"
                        : "border-warm text-muted"
                    }`}
                  >
                    {isComplete ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      item.step
                    )}
                  </span>
                  <span className="hidden sm:block">
                    <span
                      className={`block text-[10px] font-semibold uppercase tracking-[0.22em] ${
                        isActive
                          ? "text-gold"
                          : isComplete
                          ? "text-parchment/85"
                          : "text-muted"
                      }`}
                    >
                      Step 0{item.step}
                    </span>
                    <span
                      className={`block font-serif text-base ${
                        isActive ? "text-parchment" : "text-muted"
                      }`}
                    >
                      {item.title}
                    </span>
                  </span>
                  <span
                    className={`text-[11px] font-semibold uppercase tracking-[0.16em] sm:hidden ${
                      isActive
                        ? "text-gold"
                        : isComplete
                        ? "text-parchment"
                        : "text-muted"
                    }`}
                  >
                    {item.short}
                  </span>
                </button>
                {idx < STEP_META.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`h-px flex-1 transition-colors duration-300 ${
                      step > item.step ? "bg-gold/60" : "bg-warm"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Body */}
      <div className="px-5 py-7 sm:px-9 sm:py-9">
        <AnimatePresence mode="wait">
          {/* --------------------------------------------------------------- */}
          {/* STEP 1 — BRANCH, GUESTS & ZONE                                   */}
          {/* --------------------------------------------------------------- */}
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-8"
            >
              {/* Branch Selection */}
              <div>
                <p className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-gold">
                  <MapPin className="h-3.5 w-3.5" />
                  Choose Branch
                </p>
                <div className="grid gap-3.5 sm:grid-cols-2">
                  {BRANCH_LIST.map((item) => {
                    const isSelected = item.id === selectedBranch;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleBranchChange(item.id)}
                        className={`relative flex cursor-pointer flex-col rounded-sm border p-5 text-left transition-all duration-300 ${
                          isSelected
                            ? "border-gold bg-surface-elevated shadow-[0_0_0_1px_rgba(198,162,101,0.3)]"
                            : "border-warm bg-espresso/40 hover:border-warm-strong"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="font-serif text-2xl font-medium text-parchment">
                              {item.name}
                            </span>
                            <span className="ml-2 font-serif text-lg italic text-gold/90">
                              {item.district}
                            </span>
                          </div>
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                              isSelected
                                ? "border-gold bg-gold text-espresso"
                                : "border-warm"
                            }`}
                          >
                            {isSelected && <Check className="h-3 w-3" />}
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-muted">
                          {item.address}
                        </p>
                        <p className="mt-1 text-[11px] text-parchment/70">
                          {item.hoursLabel} · {item.phone}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Party Size */}
              <div>
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-gold">
                    <Users className="h-3.5 w-3.5" />
                    Party Size
                  </p>
                  <span className="text-xs text-muted">
                    {guests} {guests === 1 ? "Guest" : "Guests"} selected
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-2 sm:grid-cols-6 md:grid-cols-11">
                  {PARTY_PILLS.map((count) => {
                    const isSelected = !isLargeGroup && guests === count;
                    return (
                      <button
                        key={count}
                        type="button"
                        onClick={() => handleSelectPartyPill(count)}
                        className={`flex h-11 cursor-pointer items-center justify-center rounded-sm border text-sm font-medium transition-all duration-200 ${
                          isSelected
                            ? "border-gold bg-gold font-semibold text-espresso"
                            : "border-warm bg-espresso/40 text-parchment/85 hover:border-warm-strong hover:text-parchment"
                        }`}
                      >
                        {count}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={handleSelectLargeGroup}
                    className={`col-span-5 flex h-11 cursor-pointer items-center justify-center rounded-sm border px-3 text-xs font-semibold uppercase tracking-[0.14em] transition-all duration-200 sm:col-span-2 md:col-span-1 ${
                      isLargeGroup
                        ? "border-gold bg-gold text-espresso"
                        : "border-warm bg-espresso/40 text-parchment/85 hover:border-gold/60 hover:text-gold"
                    }`}
                  >
                    11+
                  </button>
                </div>

                <AnimatePresence>
                  {isLargeGroup && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 flex flex-col gap-4 rounded-sm border border-gold/30 bg-surface-elevated/80 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3">
                          <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                          <div className="text-xs leading-relaxed text-parchment/85">
                            <p className="font-semibold text-parchment">
                              Large Group Confirmation ({guests} guests)
                            </p>
                            <p className="mt-0.5 text-muted">
                              Parties of 11+ are confirmed directly by our host
                              team to arrange connected tables. You may submit
                              your request below or call{" "}
                              <a
                                href={branch.phoneHref}
                                className="text-gold underline-offset-2 hover:underline"
                              >
                                {branch.phone}
                              </a>
                              .
                            </p>
                          </div>
                        </div>
                        <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-sm border border-warm bg-espresso/60 p-1 sm:self-center">
                          <button
                            type="button"
                            onClick={() =>
                              setGuests((prev) => Math.max(11, prev - 1))
                            }
                            aria-label="Decrease guests"
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm text-parchment hover:bg-surface-elevated hover:text-gold"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[2.5rem] text-center font-serif text-lg text-gold">
                            {guests}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setGuests((prev) => Math.min(24, prev + 1))
                            }
                            aria-label="Increase guests"
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm text-parchment hover:bg-surface-elevated hover:text-gold"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Seating Zone */}
              <div>
                <p className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-gold">
                  <Armchair className="h-3.5 w-3.5" />
                  Seating Preference
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  {branch.seatingZones.map((zone) => {
                    const isSelected = seatingZone === zone.value;
                    return (
                      <button
                        key={zone.value}
                        type="button"
                        onClick={() => setSeatingZone(zone.value)}
                        className={`flex cursor-pointer flex-col rounded-sm border px-4 py-4 text-left transition-all duration-200 ${
                          isSelected
                            ? "border-gold bg-surface-elevated"
                            : "border-warm bg-espresso/40 hover:border-warm-strong"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-sm font-medium ${
                              isSelected ? "text-gold" : "text-parchment"
                            }`}
                          >
                            {zone.label}
                          </span>
                          {isSelected && (
                            <Check className="h-3.5 w-3.5 shrink-0 text-gold" />
                          )}
                        </div>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                          {zone.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 1 CTA */}
              <div className="flex flex-col-reverse items-stretch justify-between gap-4 border-t border-warm pt-6 sm:flex-row sm:items-center">
                <p className="flex items-center gap-2 text-xs text-muted">
                  <Car className="h-3.5 w-3.5 shrink-0 text-gold/80" />
                  <span>{branch.parkingNote}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-gold px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-espresso transition-all duration-300 hover:bg-gold-soft active:scale-[0.98]"
                >
                  Choose Date &amp; Time
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* --------------------------------------------------------------- */}
          {/* STEP 2 — DATE & LIVE TIME SLOTS                                 */}
          {/* --------------------------------------------------------------- */}
          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-8"
            >
              {/* Date Picker */}
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-gold">
                    <Calendar className="h-3.5 w-3.5" />
                    Select Date
                  </p>
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="reservation-calendar-input"
                      className="text-[11px] uppercase tracking-[0.16em] text-muted"
                    >
                      Calendar:
                    </label>
                    <input
                      ref={dateInputRef}
                      id="reservation-calendar-input"
                      type="date"
                      min={cairoToday}
                      value={selectedDate}
                      onChange={(e) => handleDateChange(e.target.value)}
                      className="cursor-pointer rounded-sm border border-warm bg-espresso px-3 py-1.5 text-xs text-parchment [color-scheme:dark] focus:border-gold focus:outline-none"
                    />
                  </div>
                </div>

                {/* Horizontal 14-day Quick Strip */}
                <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
                  {quickDates.map((d) => {
                    const isSelected = d.date === selectedDate;
                    return (
                      <button
                        key={d.date}
                        type="button"
                        onClick={() => handleDateChange(d.date)}
                        className={`flex w-[88px] shrink-0 cursor-pointer flex-col items-center rounded-sm border px-2 py-2.5 transition-all duration-200 ${
                          isSelected
                            ? "border-gold bg-gold text-espresso"
                            : "border-warm bg-espresso/45 text-parchment/85 hover:border-warm-strong"
                        }`}
                      >
                        <span
                          className={`text-[10px] font-semibold uppercase tracking-[0.12em] ${
                            isSelected ? "text-espresso/85" : "text-muted"
                          }`}
                        >
                          {d.dayLabel}
                        </span>
                        <span className="mt-1 font-serif text-xl font-semibold leading-none">
                          {d.dayNumber}
                        </span>
                        <span
                          className={`mt-1 text-[10px] uppercase tracking-[0.12em] ${
                            isSelected ? "text-espresso/80" : "text-muted"
                          }`}
                        >
                          {d.monthLabel}
                        </span>
                        {d.isWeekend && (
                          <span
                            title="Weekend Salad Bar"
                            className={`mt-1 h-1 w-1 rounded-full ${
                              isSelected ? "bg-espresso" : "bg-terracotta"
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted">
                  <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />
                  <span>
                    Fri &amp; Sat feature our Weekend Salad Bar at both
                    branches. Times shown in Cairo local time (EET/EEST).
                  </span>
                </p>
              </div>

              {/* Live Time Slots Grid */}
              <div>
                <div className="mb-3 flex flex-wrap items-start justify-between gap-2 sm:items-center">
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2">
                    <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-gold">
                      <Clock className="h-3.5 w-3.5 shrink-0" />
                      Available Seating Times
                    </p>
                    {selectedDate && (
                      <p className="pl-5 text-[11px] text-parchment/80 sm:pl-0">
                        <span className="mr-2 hidden text-gold/70 sm:inline">
                          ·
                        </span>
                        {formatReadableDate(selectedDate)}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => void loadAvailability()}
                    disabled={loadingSlots}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-muted transition-colors hover:text-gold disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3 w-3 ${loadingSlots ? "animate-spin" : ""}`}
                    />
                    Refresh
                  </button>
                </div>

                {/* Legend */}
                <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-gold" />
                    Selected
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full border border-warm-strong bg-espresso" />
                    Available
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                    Few seats left (≤ 6)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-parchment/20" />
                    Full / Unavailable
                  </span>
                </div>

                {availability?.isLocalPreview && (
                  <div className="mb-4 flex items-start gap-2.5 rounded-sm border border-gold/25 bg-surface-elevated/60 px-4 py-3 text-[11px] leading-relaxed text-parchment/80">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                    <span>
                      Displaying default schedule preview (add{" "}
                      <code className="rounded bg-espresso px-1 py-0.5 font-mono text-[10px] text-gold">
                        NEXT_PUBLIC_FIREBASE_*
                      </code>{" "}
                      to <code className="font-mono text-[10px]">.env.local</code>{" "}
                      to enable live Firestore capacity tracking &amp; booking
                      persistence).
                    </span>
                  </div>
                )}

                {loadingSlots ? (
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
                    {Array.from({ length: 15 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-14 animate-pulse rounded-sm border border-warm bg-surface-elevated/60"
                      />
                    ))}
                  </div>
                ) : slotsError ? (
                  <div className="flex flex-col items-center gap-3 rounded-sm border border-terracotta/50 bg-terracotta/10 px-6 py-8 text-center">
                    <AlertCircle className="h-5 w-5 text-terracotta" />
                    <p className="max-w-md text-xs text-parchment/90">
                      {slotsError}
                    </p>
                    <button
                      type="button"
                      onClick={() => void loadAvailability()}
                      className="cursor-pointer rounded-sm border border-gold/40 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold hover:bg-gold/10"
                    >
                      Try Again
                    </button>
                  </div>
                ) : availability?.isClosedAllDay ||
                  availability?.isAcceptingBookings === false ? (
                  <div className="rounded-sm border border-warm bg-surface-elevated/60 px-6 py-10 text-center">
                    <p className="font-serif text-2xl text-parchment">
                      Online Bookings Unavailable for This Date
                    </p>
                    <p className="mt-2 text-xs text-muted">
                      Please select another date or call {branch.name} directly
                      at{" "}
                      <a
                        href={branch.phoneHref}
                        className="text-gold underline-offset-2 hover:underline"
                      >
                        {branch.phone}
                      </a>
                      .
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
                    {(availability?.slots ?? []).map((slot) => {
                      const isSelected = selectedSlot === slot.timeSlot;
                      const isFewLeft = slot.status === "few_left";
                      const isDisabled = !slot.selectable;
                      return (
                        <button
                          key={slot.timeSlot}
                          type="button"
                          disabled={isDisabled}
                          onClick={() => setSelectedSlot(slot.timeSlot)}
                          className={`flex flex-col items-center justify-center rounded-sm border px-2 py-3 transition-all duration-200 ${
                            isSelected
                              ? "cursor-pointer border-gold bg-gold text-espresso shadow-[0_6px_18px_rgba(198,162,101,0.28)]"
                              : isDisabled
                              ? "cursor-not-allowed border-warm/40 bg-espresso/25 text-parchment/30"
                              : isFewLeft
                              ? "cursor-pointer border-amber-400/45 bg-amber-500/10 text-parchment hover:border-amber-300"
                              : "cursor-pointer border-warm bg-espresso/45 text-parchment hover:border-gold/70 hover:bg-surface-elevated"
                          }`}
                        >
                          <span className="text-xs font-semibold tracking-[0.04em] sm:text-[13px]">
                            {slot.label}
                          </span>
                          <span
                            className={`mt-1 text-[9px] font-medium uppercase tracking-[0.14em] ${
                              isSelected
                                ? "text-espresso/85"
                                : isFewLeft
                                ? "text-amber-300"
                                : isDisabled
                                ? "text-parchment/25"
                                : "text-muted"
                            }`}
                          >
                            {getSlotHint(slot)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Step 2 Navigation */}
              <div className="flex flex-col-reverse gap-3 border-t border-warm pt-6 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-sm border border-warm-strong px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-parchment transition-colors hover:border-gold hover:text-gold"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="button"
                  disabled={!selectedSlot}
                  onClick={() => setStep(3)}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-sm bg-gold px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-espresso transition-all duration-300 hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {selectedSlot
                    ? `Continue · ${formatTimeSlotLabel(selectedSlot)}`
                    : "Select a Time Slot"}
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* --------------------------------------------------------------- */}
          {/* STEP 3 — GUEST DETAILS & POLICY                                 */}
          {/* --------------------------------------------------------------- */}
          {step === 3 && (
            <motion.form
              key="step-3"
              onSubmit={handleSubmit}
              noValidate
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              {/* Selected Summary Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-warm bg-surface-elevated/70 px-5 py-4 text-xs">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-parchment/90">
                  <span className="font-serif text-lg text-gold">
                    {branch.name}
                  </span>
                  <span>
                    {selectedDate ? formatReadableDate(selectedDate) : ""}
                  </span>
                  <span className="font-semibold text-gold-soft">
                    {selectedSlot ? formatTimeSlotLabel(selectedSlot) : ""}
                  </span>
                  <span>
                    {guests} {guests === 1 ? "Guest" : "Guests"}
                  </span>
                  <span className="text-muted">{zoneLabel}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="cursor-pointer text-[11px] font-semibold uppercase tracking-[0.18em] text-gold underline-offset-4 hover:underline"
                >
                  Change
                </button>
              </div>

              {/* Name & Egyptian Phone */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="guest-full-name"
                    className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.22em] text-gold"
                  >
                    Full Name <span className="text-terracotta">*</span>
                  </label>
                  <input
                    id="guest-full-name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="e.g., Omar Hassan"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (formErrors.name) {
                        setFormErrors((prev) => ({ ...prev, name: undefined }));
                      }
                    }}
                    className={`w-full rounded-sm border bg-espresso/60 px-4 py-3 text-sm text-parchment placeholder:text-muted/60 focus:outline-none ${
                      formErrors.name
                        ? "border-terracotta focus:border-terracotta"
                        : "border-warm focus:border-gold"
                    }`}
                  />
                  {formErrors.name && (
                    <p className="mt-1.5 text-xs text-rose-300">
                      {formErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="guest-phone"
                    className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.22em] text-gold"
                  >
                    Egyptian Mobile <span className="text-terracotta">*</span>
                  </label>
                  <input
                    id="guest-phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    inputMode="tel"
                    placeholder="010 1234 5678"
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      if (formErrors.phone) {
                        setFormErrors((prev) => ({
                          ...prev,
                          phone: undefined,
                        }));
                      }
                    }}
                    onBlur={() => {
                      const normalized = normalizeEgyptianPhone(customerPhone);
                      if (normalized) {
                        setCustomerPhone(formatEgyptianPhone(normalized));
                      }
                    }}
                    className={`w-full rounded-sm border bg-espresso/60 px-4 py-3 text-sm text-parchment placeholder:text-muted/60 focus:outline-none ${
                      formErrors.phone
                        ? "border-terracotta focus:border-terracotta"
                        : "border-warm focus:border-gold"
                    }`}
                  />
                  {formErrors.phone ? (
                    <p className="mt-1.5 text-xs text-rose-300">
                      {formErrors.phone}
                    </p>
                  ) : (
                    <p className="mt-1.5 text-[11px] text-muted">
                      Accepts 010, 011, 012, or 015 (11 digits)
                    </p>
                  )}
                </div>
              </div>

              {/* Cheese Wheel Request Highlight Toggle */}
              <button
                type="button"
                onClick={handleToggleCheeseWheel}
                className={`flex w-full cursor-pointer items-start justify-between gap-4 rounded-sm border px-5 py-4 text-left transition-all duration-300 ${
                  occasion === "Cheese Wheel Experience"
                    ? "border-gold bg-gold/12 shadow-[0_0_0_1px_rgba(198,162,101,0.3)]"
                    : "border-warm bg-espresso/45 hover:border-gold/55"
                }`}
              >
                <div className="flex items-start gap-3">
                  <Sparkles
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      occasion === "Cheese Wheel Experience"
                        ? "text-gold"
                        : "text-gold/70"
                    }`}
                  />
                  <div>
                    <p className="font-serif text-lg font-medium text-parchment">
                      Cheese Wheel Request
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      Alert our team in advance to prepare tableside 24-month
                      Parmigiano Reggiano service for your table.
                    </p>
                  </div>
                </div>
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border transition-colors ${
                    occasion === "Cheese Wheel Experience"
                      ? "border-gold bg-gold text-espresso"
                      : "border-warm"
                  }`}
                >
                  {occasion === "Cheese Wheel Experience" && (
                    <Check className="h-3.5 w-3.5" />
                  )}
                </span>
              </button>

              {/* Special Occasion Tags */}
              <div>
                <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
                  Special Occasion
                </p>
                <div className="flex flex-wrap gap-2">
                  {OCCASION_OPTIONS.filter((opt) => !opt.highlight).map(
                    (opt) => {
                      const isSelected = occasion === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setOccasion(opt.value)}
                          className={`cursor-pointer rounded-sm border px-4 py-2 text-xs font-medium tracking-[0.06em] transition-all duration-200 ${
                            isSelected
                              ? "border-gold bg-gold text-espresso font-semibold"
                              : "border-warm bg-espresso/45 text-parchment/85 hover:border-warm-strong"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              {/* Special Notes */}
              <div>
                <label
                  htmlFor="guest-notes"
                  className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.22em] text-gold"
                >
                  Special Notes{" "}
                  <span className="font-normal normal-case tracking-normal text-muted">
                    (Optional)
                  </span>
                </label>
                <textarea
                  id="guest-notes"
                  rows={3}
                  maxLength={350}
                  placeholder="High chair, allergies, birthday cake request, or preferred table..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full resize-none rounded-sm border border-warm bg-espresso/60 px-4 py-3 text-sm text-parchment placeholder:text-muted/60 focus:border-gold focus:outline-none"
                />
              </div>

              {/* Policy Strip */}
              <div className="flex items-start gap-2.5 border-l-2 border-gold/60 bg-surface-elevated/80 px-4 py-3 text-xs leading-relaxed text-parchment/85">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                <span>
                  Reservations are held for a{" "}
                  <strong>{GRACE_PERIOD_MINUTES}-minute grace period</strong>.{" "}
                  {branch.parkingNote}
                </span>
              </div>

              {/* Submission Error Banner */}
              {submitError && (
                <div
                  role="alert"
                  className="flex flex-col gap-3 rounded-sm border border-terracotta/60 bg-terracotta/12 px-5 py-4 text-xs text-parchment sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                    <span className="leading-relaxed">{submitError}</span>
                  </div>
                  <a
                    href={branch.phoneHref}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-gold/50 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold hover:bg-gold/10"
                  >
                    <Phone className="h-3 w-3" />
                    Call {branch.name}
                  </a>
                </div>
              )}

              {/* Step 3 Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-warm pt-6 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setStep(2)}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-sm border border-warm-strong px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-parchment transition-colors hover:border-gold hover:text-gold disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-sm bg-gold px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-espresso shadow-[0_10px_28px_rgba(198,162,101,0.22)] transition-all duration-300 hover:bg-gold-soft disabled:cursor-wait disabled:opacity-70"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Confirming...
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" />
                      Confirm Reservation
                    </>
                  )}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
