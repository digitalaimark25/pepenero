import {
  CAIRO_TIMEZONE,
  getBranchConfig,
  getZoneDisplayLabel,
} from "@/config/branches";
import type {
  BranchId,
  Reservation,
  SlotAvailabilityStatus,
  TimeSlotAvailability,
} from "@/types/reservation";

/**
 * Returns the current date (YYYY-MM-DD) and minutes since midnight
 * in the Africa/Cairo timezone.
 */
export function getCairoNow(): { date: string; minutesOfDay: number } {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: CAIRO_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const parts = formatter.formatToParts(new Date());
  const lookup = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const rawHour = Number(lookup.hour);
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(lookup.minute);

  return {
    date: `${lookup.year}-${lookup.month}-${lookup.day}`,
    minutesOfDay: hour * 60 + minute,
  };
}

export function timeStringToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m;
}

export function minutesToTimeString(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function formatTimeSlotLabel(timeStr: string): string {
  const [hStr, mStr] = timeStr.split(":");
  const hour24 = Number(hStr);
  const minute = Number(mStr);
  const suffix = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${String(minute).padStart(2, "0")} ${suffix}`;
}

/**
 * Generates an ordered list of 24-hour HH:mm slot strings between
 * openingTime and lastSeatingTime inclusive (default 12:00 → 23:00 every 30 min).
 */
export function generateTimeSlots(
  openingTime: string,
  lastSeatingTime: string,
  intervalMinutes: number
): string[] {
  const start = timeStringToMinutes(openingTime);
  const end = timeStringToMinutes(lastSeatingTime);
  const slots: string[] = [];

  for (let t = start; t <= end; t += intervalMinutes) {
    slots.push(minutesToTimeString(t));
  }

  return slots;
}

export interface QuickDateOption {
  date: string; // YYYY-MM-DD
  dayLabel: string; // "Today", "Tomorrow", or weekday short ("Mon")
  dayNumber: string; // "26"
  monthLabel: string; // "Dec"
  isWeekend: boolean; // Friday / Saturday in Egypt
}

export function addDaysToDateKey(dateKey: string, daysToAdd: number): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day + daysToAdd));
  const y = utc.getUTCFullYear();
  const m = String(utc.getUTCMonth() + 1).padStart(2, "0");
  const d = String(utc.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getQuickDates(count = 14, baseDate?: string): QuickDateOption[] {
  const today = baseDate ?? getCairoNow().date;
  const options: QuickDateOption[] = [];

  for (let i = 0; i < count; i++) {
    const dateKey = addDaysToDateKey(today, i);
    const [year, month, day] = dateKey.split("-").map(Number);
    const noonUtc = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));

    const weekdayShort = new Intl.DateTimeFormat("en-US", {
      timeZone: CAIRO_TIMEZONE,
      weekday: "short",
    }).format(noonUtc);
    const monthLabel = new Intl.DateTimeFormat("en-US", {
      timeZone: CAIRO_TIMEZONE,
      month: "short",
    }).format(noonUtc);

    const dayLabel =
      i === 0 ? "Today" : i === 1 ? "Tomorrow" : weekdayShort;
    const isWeekend = weekdayShort === "Fri" || weekdayShort === "Sat";

    options.push({
      date: dateKey,
      dayLabel,
      dayNumber: String(day),
      monthLabel,
      isWeekend,
    });
  }

  return options;
}

export function formatReadableDate(dateKey: string): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  const noonUtc = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return new Intl.DateTimeFormat("en-US", {
    timeZone: CAIRO_TIMEZONE,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(noonUtc);
}

/**
 * Computes availability state for every 30-minute time slot using ONLY
 * aggregated `slotControls` counts (never exposes individual reservations).
 */
export function computeSlotAvailability(params: {
  branchId: BranchId;
  date: string;
  guests: number;
  capacity: number;
  openingTime: string;
  lastSeatingTime: string;
  slotIntervalMinutes: number;
  bookedBySlot: Record<string, number>;
  blockedSlots: string[];
  isClosedAllDay: boolean;
  isAcceptingBookings: boolean;
}): TimeSlotAvailability[] {
  const {
    branchId,
    date,
    guests,
    capacity,
    openingTime,
    lastSeatingTime,
    slotIntervalMinutes,
    bookedBySlot,
    blockedSlots,
    isClosedAllDay,
    isAcceptingBookings,
  } = params;

  const branch = getBranchConfig(branchId);
  const cairoNow = getCairoNow();
  const isToday = date === cairoNow.date;
  const isPastDate = date < cairoNow.date;
  const blockedSet = new Set(blockedSlots);
  const slotStrings = generateTimeSlots(
    openingTime,
    lastSeatingTime,
    slotIntervalMinutes
  );

  // Give the host stand at least a 15-minute lead buffer for same-day web bookings
  const minTodayMinutes = cairoNow.minutesOfDay + 15;

  return slotStrings.map((timeSlot) => {
    const booked = Math.max(0, Number(bookedBySlot[timeSlot] ?? 0));
    const remaining = Math.max(0, capacity - booked);
    const slotMinutes = timeStringToMinutes(timeSlot);

    let status: SlotAvailabilityStatus = "available";
    let selectable = true;

    if (!isAcceptingBookings || isClosedAllDay) {
      status = "closed";
      selectable = false;
    } else if (isPastDate || (isToday && slotMinutes <= minTodayMinutes)) {
      status = "past";
      selectable = false;
    } else if (blockedSet.has(timeSlot)) {
      status = "blocked";
      selectable = false;
    } else if (remaining < guests || remaining === 0) {
      status = "full";
      selectable = false;
    } else if (remaining <= branch.lowAvailabilityThreshold) {
      status = "few_left";
      selectable = true;
    }

    return {
      timeSlot,
      label: formatTimeSlotLabel(timeSlot),
      capacity,
      booked,
      remaining,
      status,
      selectable,
    };
  });
}

/**
 * Strips whitespace, dashes, and leading country code (+20 / 0020) and returns
 * the normalized 11-digit Egyptian mobile number (010/011/012/015), or null.
 */
export function normalizeEgyptianPhone(raw: string): string | null {
  let digits = raw.replace(/[\s\-().]/g, "");
  if (digits.startsWith("+20")) {
    digits = `0${digits.slice(3)}`;
  } else if (digits.startsWith("0020")) {
    digits = `0${digits.slice(4)}`;
  } else if (digits.startsWith("20") && digits.length === 12) {
    digits = `0${digits.slice(2)}`;
  }
  if (/^01[0125]\d{8}$/.test(digits)) {
    return digits;
  }
  return null;
}

export function formatEgyptianPhone(normalized: string): string {
  if (normalized.length !== 11) return normalized;
  return `${normalized.slice(0, 3)} ${normalized.slice(3)}`;
}

export function generateBookingCode(branchId: BranchId): string {
  const { codePrefix } = getBranchConfig(branchId);
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `PEP-${codePrefix}-${randomDigits}`;
}

export function buildWhatsAppUrl(reservation: Reservation): string {
  const branch = getBranchConfig(reservation.branchId);
  const zoneLabel = getZoneDisplayLabel(
    reservation.branchId,
    reservation.seatingZone
  );
  const lines = [
    `Hello Pepenero ${branch.name}!`,
    `My booking code is *${reservation.bookingCode}*.`,
    `Date: ${formatReadableDate(reservation.date)} at ${formatTimeSlotLabel(
      reservation.timeSlot
    )}`,
    `Guests: ${reservation.guests} (${zoneLabel})`,
    `Name: ${reservation.customerName}`,
    "",
    "I'd like to confirm / let the team know I'm running a few minutes late.",
  ];
  return `https://wa.me/${branch.whatsappNumber}?text=${encodeURIComponent(
    lines.join("\n")
  )}`;
}

/**
 * Converts a Cairo local date + time (Africa/Cairo) into a UTC timestamp
 * suitable for RFC 5545 `.ics` DTSTART/DTEND fields, accounting for DST rules.
 */
function cairoLocalToUtcDate(dateKey: string, timeStr: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  const [h, min] = timeStr.split(":").map(Number);
  // Start with UTC guess matching the wall clock numbers
  const guess = Date.UTC(y, m - 1, d, h, min, 0);

  const tzFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: CAIRO_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const parts = tzFormatter.formatToParts(new Date(guess));
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const tzHour = Number(map.hour) === 24 ? 0 : Number(map.hour);
  const tzAsUtc = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    tzHour,
    Number(map.minute),
    0
  );

  // Offset between Cairo local time and UTC at that instant
  const offsetMs = tzAsUtc - guess;
  return new Date(guess - offsetMs);
}

function formatIcsUtc(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  const h = String(date.getUTCHours()).padStart(2, "0");
  const min = String(date.getUTCMinutes()).padStart(2, "0");
  return `${y}${m}${d}T${h}${min}00Z`;
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

export function buildIcsContent(reservation: Reservation): string {
  const branch = getBranchConfig(reservation.branchId);
  const zoneLabel = getZoneDisplayLabel(
    reservation.branchId,
    reservation.seatingZone
  );
  const startUtc = cairoLocalToUtcDate(reservation.date, reservation.timeSlot);
  const endUtc = new Date(startUtc.getTime() + 90 * 60 * 1000); // 90-min reservation window

  const descriptionParts = [
    `Booking Code: ${reservation.bookingCode}`,
    `Guests: ${reservation.guests}`,
    `Seating: ${zoneLabel}`,
    reservation.occasion !== "None" ? `Occasion: ${reservation.occasion}` : "",
    reservation.notes ? `Notes: ${reservation.notes}` : "",
    `Phone: ${branch.phone}`,
    "Policy: Reservations are held for a 15-minute grace period.",
  ].filter(Boolean);

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Pepenero Ristorante Italiano//Reservations//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${reservation.bookingCode}@pepenero.eg`,
    `DTSTAMP:${formatIcsUtc(new Date())}`,
    `DTSTART:${formatIcsUtc(startUtc)}`,
    `DTEND:${formatIcsUtc(endUtc)}`,
    `SUMMARY:${escapeIcsText(
      `Dinner at Pepenero ${branch.name} (${reservation.bookingCode})`
    )}`,
    `LOCATION:${escapeIcsText(branch.address)}`,
    `DESCRIPTION:${escapeIcsText(descriptionParts.join("\n"))}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function downloadIcsFile(reservation: Reservation): void {
  const content = buildIcsContent(reservation);
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `pepenero-${reservation.bookingCode.toLowerCase()}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
