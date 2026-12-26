import {
  collection,
  doc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import { getBranchConfig } from "@/config/branches";
import { generateBookingCode } from "@/lib/availability";
import { getFirebaseDb, isFirebaseConfigured } from "@/lib/firebase";
import type {
  BranchId,
  Occasion,
  Reservation,
  ReservationSource,
  ReservationStatus,
  SeatingZone,
  SlotControl,
} from "@/types/reservation";

const ACTIVE_STATUSES = new Set<ReservationStatus>([
  "pending",
  "confirmed",
  "seated",
  "completed",
]);

const RELEASED_STATUSES = new Set<ReservationStatus>(["cancelled", "no_show"]);

export function isSlotOccupyingStatus(status: ReservationStatus): boolean {
  return ACTIVE_STATUSES.has(status);
}

/**
 * Normalizes a raw Firestore reservation document safely.
 */
function mapReservationDoc(id: string, data: Record<string, unknown>): Reservation {
  const branchId: BranchId =
    data.branchId === "new_cairo" ? "new_cairo" : "korba";
  return {
    id,
    bookingCode:
      typeof data.bookingCode === "string" ? data.bookingCode : "PEP-—",
    branchId,
    date: typeof data.date === "string" ? data.date : "",
    timeSlot: typeof data.timeSlot === "string" ? data.timeSlot : "12:00",
    guests: Number(data.guests) || 1,
    seatingZone:
      data.seatingZone === "Indoor" ||
      data.seatingZone === "Outdoor Terrace" ||
      data.seatingZone === "No Preference"
        ? data.seatingZone
        : "No Preference",
    customerName:
      typeof data.customerName === "string" ? data.customerName : "Guest",
    customerPhone:
      typeof data.customerPhone === "string" ? data.customerPhone : "",
    occasion:
      data.occasion === "Birthday" ||
      data.occasion === "Anniversary" ||
      data.occasion === "Business" ||
      data.occasion === "Cheese Wheel Experience"
        ? data.occasion
        : "None",
    notes: typeof data.notes === "string" ? data.notes : "",
    status:
      data.status === "pending" ||
      data.status === "confirmed" ||
      data.status === "seated" ||
      data.status === "completed" ||
      data.status === "no_show" ||
      data.status === "cancelled"
        ? data.status
        : "pending",
    source:
      data.source === "web" ||
      data.source === "phone" ||
      data.source === "walk_in"
        ? data.source
        : "web",
    createdAt:
      typeof data.createdAt === "string"
        ? data.createdAt
        : (data.createdAt as Reservation["createdAt"]) ?? "",
    isDemo: Boolean(data.isDemo),
  };
}

/**
 * Live subscription to all reservations for a single date.
 * Intentionally uses ONLY `where("date", "==", date)` so NO composite
 * Firestore index is required; branch/status/search filtering and time sorting
 * are performed client-side.
 */
export function subscribeReservationsByDate(
  date: string,
  onData: (reservations: Reservation[]) => void,
  onError: (message: string) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db || !isFirebaseConfigured) {
    onError("Firebase is not configured.");
    return () => {};
  }

  const q = query(collection(db, "reservations"), where("date", "==", date));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) =>
        mapReservationDoc(d.id, d.data() as Record<string, unknown>)
      );
      list.sort((a, b) => {
        if (a.timeSlot !== b.timeSlot) {
          return a.timeSlot.localeCompare(b.timeSlot);
        }
        return a.customerName.localeCompare(b.customerName);
      });
      onData(list);
    },
    (err) => {
      onError(err.message || "Unable to stream live reservations.");
    }
  );
}

/**
 * Live subscription to a single branch/date `slotControls` document.
 */
export function subscribeSlotControl(
  branchId: BranchId,
  date: string,
  onData: (control: SlotControl) => void,
  onError: (message: string) => void
): Unsubscribe {
  const db = getFirebaseDb();
  if (!db || !isFirebaseConfigured) {
    onError("Firebase is not configured.");
    return () => {};
  }

  const ref = doc(db, "slotControls", `${branchId}_${date}`);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData({
          bookedBySlot: {},
          blockedSlots: [],
          customCapacity: null,
          isClosedAllDay: false,
        });
        return;
      }
      const data = snap.data();
      onData({
        bookedBySlot: (data.bookedBySlot as Record<string, number>) ?? {},
        blockedSlots: Array.isArray(data.blockedSlots)
          ? (data.blockedSlots as string[])
          : [],
        customCapacity:
          typeof data.customCapacity === "number"
            ? (data.customCapacity as number)
            : null,
        isClosedAllDay: Boolean(data.isClosedAllDay),
      });
    },
    (err) => {
      onError(err.message || "Unable to stream slot controls.");
    }
  );
}

/**
 * Updates a reservation's workflow status inside a Firestore transaction.
 * CRITICAL: When transitioning from an active state into `cancelled` or
 * `no_show`, atomically decrements `slotControls/{branchId}_{date}.bookedBySlot[timeSlot]`
 * so those seats immediately return to live online availability.
 */
export async function updateReservationStatus(
  reservation: Reservation,
  nextStatus: ReservationStatus
): Promise<{ seatsReleased: number }> {
  const db = getFirebaseDb();
  if (!db || !isFirebaseConfigured) {
    throw new Error("Firebase is not configured.");
  }

  const resRef = doc(db, "reservations", reservation.id);
  const slotRef = doc(
    db,
    "slotControls",
    `${reservation.branchId}_${reservation.date}`
  );
  let seatsReleased = 0;

  await runTransaction(db, async (transaction) => {
    const [resSnap, slotSnap] = await Promise.all([
      transaction.get(resRef),
      transaction.get(slotRef),
    ]);

    if (!resSnap.exists()) {
      throw new Error("Reservation no longer exists.");
    }

    const currentData = resSnap.data() as Record<string, unknown>;
    const currentStatus = (currentData.status as ReservationStatus) ?? "pending";
    const guests = Math.max(1, Number(currentData.guests ?? reservation.guests));
    const timeSlot = String(currentData.timeSlot ?? reservation.timeSlot);

    if (currentStatus === nextStatus) {
      return;
    }

    transaction.update(resRef, {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });

    const wasActive = ACTIVE_STATUSES.has(currentStatus);
    const willBeReleased = RELEASED_STATUSES.has(nextStatus);
    const wasReleased = RELEASED_STATUSES.has(currentStatus);
    const willBeActive = ACTIVE_STATUSES.has(nextStatus);

    if ((wasActive && willBeReleased) || (wasReleased && willBeActive)) {
      const slotData = slotSnap.exists() ? slotSnap.data() : {};
      const bookedBySlot: Record<string, number> = {
        ...((slotData.bookedBySlot as Record<string, number>) ?? {}),
      };
      const blockedSlots: string[] = Array.isArray(slotData.blockedSlots)
        ? (slotData.blockedSlots as string[])
        : [];
      const customCapacity: number | null =
        typeof slotData.customCapacity === "number"
          ? (slotData.customCapacity as number)
          : null;
      const isClosedAllDay = Boolean(slotData.isClosedAllDay);

      const currentBooked = Math.max(0, Number(bookedBySlot[timeSlot] ?? 0));

      if (wasActive && willBeReleased) {
        const nextBooked = Math.max(0, currentBooked - guests);
        seatsReleased = currentBooked - nextBooked;
        bookedBySlot[timeSlot] = nextBooked;
      } else if (wasReleased && willBeActive) {
        bookedBySlot[timeSlot] = currentBooked + guests;
      }

      transaction.set(
        slotRef,
        {
          bookedBySlot,
          blockedSlots,
          customCapacity,
          isClosedAllDay,
        },
        { merge: true }
      );
    }
  });

  return { seatsReleased };
}

export interface CreateStaffReservationInput {
  branchId: BranchId;
  date: string;
  timeSlot: string;
  guests: number;
  seatingZone: SeatingZone;
  customerName: string;
  customerPhone: string;
  occasion: Occasion;
  notes: string;
  source: Extract<ReservationSource, "phone" | "walk_in">;
  status: Extract<ReservationStatus, "confirmed" | "seated">;
  allowOverbook?: boolean;
}

/**
 * Logs a manual Phone or Walk-in booking into `reservations` and increments
 * `slotControls/{branchId}_{date}.bookedBySlot[timeSlot]` atomically.
 */
export async function createStaffReservation(
  input: CreateStaffReservationInput
): Promise<Reservation> {
  const db = getFirebaseDb();
  if (!db || !isFirebaseConfigured) {
    throw new Error("Firebase is not configured.");
  }

  const branch = getBranchConfig(input.branchId);
  const slotRef = doc(db, "slotControls", `${input.branchId}_${input.date}`);
  const settingsRef = doc(db, "branchSettings", input.branchId);
  const resRef = doc(collection(db, "reservations"));
  const bookingCode = generateBookingCode(input.branchId);

  await runTransaction(db, async (transaction) => {
    const [slotSnap, settingsSnap] = await Promise.all([
      transaction.get(slotRef),
      transaction.get(settingsRef),
    ]);

    const slotData = slotSnap.exists() ? slotSnap.data() : {};
    const settingsData = settingsSnap.exists() ? settingsSnap.data() : {};

    const bookedBySlot: Record<string, number> = {
      ...((slotData.bookedBySlot as Record<string, number>) ?? {}),
    };
    const blockedSlots: string[] = Array.isArray(slotData.blockedSlots)
      ? (slotData.blockedSlots as string[])
      : [];
    const customCapacity: number | null =
      typeof slotData.customCapacity === "number"
        ? (slotData.customCapacity as number)
        : null;
    const isClosedAllDay = Boolean(slotData.isClosedAllDay);

    const capacity =
      customCapacity ??
      (typeof settingsData.defaultSlotCapacity === "number"
        ? (settingsData.defaultSlotCapacity as number)
        : branch.defaultSlotCapacity);

    const currentBooked = Math.max(
      0,
      Number(bookedBySlot[input.timeSlot] ?? 0)
    );

    if (!input.allowOverbook && currentBooked + input.guests > capacity) {
      throw new Error(
        `Slot capacity exceeded (${currentBooked}/${capacity} booked). Toggle "Allow overbooking" if seating manually.`
      );
    }

    transaction.set(resRef, {
      id: resRef.id,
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
      status: input.status,
      source: input.source,
      createdAt: serverTimestamp(),
    });

    bookedBySlot[input.timeSlot] = currentBooked + input.guests;
    transaction.set(
      slotRef,
      {
        bookedBySlot,
        blockedSlots,
        customCapacity,
        isClosedAllDay,
      },
      { merge: true }
    );
  });

  return {
    id: resRef.id,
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
    status: input.status,
    source: input.source,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Updates `slotControls/{branchId}_{date}` fields (blockedSlots, customCapacity,
 * isClosedAllDay) without overwriting existing `bookedBySlot` counts.
 */
export async function updateSlotControlFields(
  branchId: BranchId,
  date: string,
  patch: Partial<Pick<SlotControl, "blockedSlots" | "customCapacity" | "isClosedAllDay">>
): Promise<void> {
  const db = getFirebaseDb();
  if (!db || !isFirebaseConfigured) {
    throw new Error("Firebase is not configured.");
  }

  const slotRef = doc(db, "slotControls", `${branchId}_${date}`);
  await setDoc(slotRef, patch, { merge: true });
}
