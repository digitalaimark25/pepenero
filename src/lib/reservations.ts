import {
  collection,
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";
import { getBranchConfig } from "@/config/branches";
import {
  computeSlotAvailability,
  generateBookingCode,
} from "@/lib/availability";
import { getFirebaseDb, isFirebaseConfigured } from "@/lib/firebase";
import type {
  BranchId,
  BranchSettings,
  CreateReservationInput,
  DayAvailability,
  Reservation,
  SlotControl,
} from "@/types/reservation";

export class ReservationError extends Error {
  code:
    | "FIREBASE_NOT_CONFIGURED"
    | "SLOT_CLOSED"
    | "SLOT_BLOCKED"
    | "SLOT_FULL"
    | "TRANSACTION_FAILED";

  constructor(code: ReservationError["code"], message: string) {
    super(message);
    this.name = "ReservationError";
    this.code = code;
  }
}

const DEFAULT_SLOT_CONTROL: SlotControl = {
  bookedBySlot: {},
  blockedSlots: [],
  customCapacity: null,
  isClosedAllDay: false,
};

/**
 * Privacy-first availability fetch:
 * Reads ONLY `branchSettings/{branchId}` and `slotControls/{branchId}_{date}`.
 * NEVER queries the `reservations` collection from the public client.
 */
export async function fetchDayAvailability(params: {
  branchId: BranchId;
  date: string;
  guests: number;
}): Promise<DayAvailability> {
  const { branchId, date, guests } = params;
  const branch = getBranchConfig(branchId);
  const db = getFirebaseDb();

  if (!db || !isFirebaseConfigured) {
    const slots = computeSlotAvailability({
      branchId,
      date,
      guests,
      capacity: branch.defaultSlotCapacity,
      openingTime: branch.openingTime,
      lastSeatingTime: branch.lastSeatingTime,
      slotIntervalMinutes: branch.slotIntervalMinutes,
      bookedBySlot: {},
      blockedSlots: [],
      isClosedAllDay: false,
      isAcceptingBookings: true,
    });

    return {
      branchId,
      date,
      capacity: branch.defaultSlotCapacity,
      isClosedAllDay: false,
      isAcceptingBookings: true,
      slots,
      isLocalPreview: true,
    };
  }

  const slotControlRef = doc(db, "slotControls", `${branchId}_${date}`);
  const settingsRef = doc(db, "branchSettings", branchId);

  const [slotSnap, settingsSnap] = await Promise.all([
    getDoc(slotControlRef),
    getDoc(settingsRef),
  ]);

  const control: SlotControl = slotSnap.exists()
    ? {
        bookedBySlot:
          (slotSnap.data().bookedBySlot as Record<string, number>) ?? {},
        blockedSlots: Array.isArray(slotSnap.data().blockedSlots)
          ? (slotSnap.data().blockedSlots as string[])
          : [],
        customCapacity:
          typeof slotSnap.data().customCapacity === "number"
            ? (slotSnap.data().customCapacity as number)
            : null,
        isClosedAllDay: Boolean(slotSnap.data().isClosedAllDay),
      }
    : DEFAULT_SLOT_CONTROL;

  const settings: BranchSettings = settingsSnap.exists()
    ? (settingsSnap.data() as BranchSettings)
    : {};

  const capacity =
    control.customCapacity ??
    settings.defaultSlotCapacity ??
    branch.defaultSlotCapacity;
  const openingTime = settings.openingTime ?? branch.openingTime;
  const lastSeatingTime = settings.lastSeatingTime ?? branch.lastSeatingTime;
  const slotIntervalMinutes =
    settings.slotIntervalMinutes ?? branch.slotIntervalMinutes;
  const isAcceptingBookings = settings.isAcceptingBookings !== false;

  const slots = computeSlotAvailability({
    branchId,
    date,
    guests,
    capacity,
    openingTime,
    lastSeatingTime,
    slotIntervalMinutes,
    bookedBySlot: control.bookedBySlot,
    blockedSlots: control.blockedSlots,
    isClosedAllDay: control.isClosedAllDay,
    isAcceptingBookings,
  });

  return {
    branchId,
    date,
    capacity,
    isClosedAllDay: control.isClosedAllDay,
    isAcceptingBookings,
    slots,
    isLocalPreview: false,
  };
}

/**
 * Fires a non-blocking notification request to `/api/notify` (stubbed for Telegram
 * wiring in a subsequent step). Errors are logged without blocking guest confirmation.
 */
function notifyReservationCreated(reservation: Reservation): void {
  fetch("/api/notify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type: "new_reservation",
      reservation: {
        id: reservation.id,
        bookingCode: reservation.bookingCode,
        branchId: reservation.branchId,
        date: reservation.date,
        timeSlot: reservation.timeSlot,
        guests: reservation.guests,
        seatingZone: reservation.seatingZone,
        customerName: reservation.customerName,
        customerPhone: reservation.customerPhone,
        occasion: reservation.occasion,
        notes: reservation.notes,
        status: reservation.status,
        source: reservation.source,
      },
    }),
  }).catch(() => {
    // Non-blocking: booking is already committed in Firestore
  });
}

/**
 * Commits a reservation atomically via Firestore `runTransaction`:
 * 1. Re-reads `branchSettings/{branchId}` and `slotControls/{branchId}_{date}`.
 * 2. Verifies the date is open, slot is not blocked, and capacity holds.
 * 3. Creates the new document inside `reservations`.
 * 4. Increments `slotControls/{branchId}_{date}.bookedBySlot[timeSlot]` by `guests`.
 */
export async function createReservation(
  input: CreateReservationInput
): Promise<Reservation> {
  const db = getFirebaseDb();
  const branch = getBranchConfig(input.branchId);

  if (!db || !isFirebaseConfigured) {
    throw new ReservationError(
      "FIREBASE_NOT_CONFIGURED",
      `Online reservations require Firebase environment variables in .env.local. Please call ${branch.name} directly at ${branch.phone} to book.`
    );
  }

  const slotControlRef = doc(
    db,
    "slotControls",
    `${input.branchId}_${input.date}`
  );
  const settingsRef = doc(db, "branchSettings", input.branchId);
  const reservationRef = doc(collection(db, "reservations"));
  const bookingCode = generateBookingCode(input.branchId);

  try {
    await runTransaction(db, async (transaction) => {
      const [slotSnap, settingsSnap] = await Promise.all([
        transaction.get(slotControlRef),
        transaction.get(settingsRef),
      ]);

      const settings: BranchSettings = settingsSnap.exists()
        ? (settingsSnap.data() as BranchSettings)
        : {};

      if (settings.isAcceptingBookings === false) {
        throw new ReservationError(
          "SLOT_CLOSED",
          `${branch.name} is temporarily paused for online reservations. Please call ${branch.phone}.`
        );
      }

      const existingData = slotSnap.exists() ? slotSnap.data() : {};
      const bookedBySlot: Record<string, number> = {
        ...((existingData.bookedBySlot as Record<string, number>) ?? {}),
      };
      const blockedSlots: string[] = Array.isArray(existingData.blockedSlots)
        ? (existingData.blockedSlots as string[])
        : [];
      const customCapacity: number | null =
        typeof existingData.customCapacity === "number"
          ? (existingData.customCapacity as number)
          : null;
      const isClosedAllDay = Boolean(existingData.isClosedAllDay);

      if (isClosedAllDay) {
        throw new ReservationError(
          "SLOT_CLOSED",
          `${branch.name} is closed for online reservations on this date.`
        );
      }

      if (blockedSlots.includes(input.timeSlot)) {
        throw new ReservationError(
          "SLOT_BLOCKED",
          "This time slot was just reserved for a private event. Please pick another time."
        );
      }

      const capacity =
        customCapacity ??
        settings.defaultSlotCapacity ??
        branch.defaultSlotCapacity;
      const currentBooked = Math.max(
        0,
        Number(bookedBySlot[input.timeSlot] ?? 0)
      );

      if (currentBooked + input.guests > capacity) {
        throw new ReservationError(
          "SLOT_FULL",
          "Not enough seats remain for this time slot. Please choose a different time."
        );
      }

      // 1) Write reservation document
      transaction.set(reservationRef, {
        id: reservationRef.id,
        bookingCode,
        branchId: input.branchId,
        date: input.date,
        timeSlot: input.timeSlot,
        guests: input.guests,
        seatingZone: input.seatingZone,
        customerName: input.customerName.trim(),
        customerPhone: input.customerPhone,
        occasion: input.occasion,
        notes: input.notes.trim(),
        status: "pending",
        source: "web",
        createdAt: serverTimestamp(),
      });

      // 2) Increment aggregated guest count atomically inside slotControls
      bookedBySlot[input.timeSlot] = currentBooked + input.guests;
      transaction.set(
        slotControlRef,
        {
          bookedBySlot,
          blockedSlots,
          customCapacity,
          isClosedAllDay,
        },
        { merge: true }
      );
    });
  } catch (err) {
    if (err instanceof ReservationError) {
      throw err;
    }
    throw new ReservationError(
      "TRANSACTION_FAILED",
      `We couldn't confirm your table right now. Please try again or call ${branch.name} at ${branch.phone}.`
    );
  }

  const created: Reservation = {
    id: reservationRef.id,
    bookingCode,
    branchId: input.branchId,
    date: input.date,
    timeSlot: input.timeSlot,
    guests: input.guests,
    seatingZone: input.seatingZone,
    customerName: input.customerName.trim(),
    customerPhone: input.customerPhone,
    occasion: input.occasion,
    notes: input.notes.trim(),
    status: "pending",
    source: "web",
    createdAt: new Date().toISOString(),
  };

  notifyReservationCreated(created);
  return created;
}
