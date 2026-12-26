import {
  collection,
  doc,
  getDocs,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { addDaysToDateKey, getCairoNow } from "@/lib/availability";
import { getFirebaseDb, isFirebaseConfigured } from "@/lib/firebase";
import type {
  BranchId,
  Occasion,
  ReservationSource,
  ReservationStatus,
  SeatingZone,
} from "@/types/reservation";

interface DemoBookingSeed {
  docId: string;
  bookingCode: string;
  branchId: BranchId;
  dayOffset: 0 | 1; // 0 = Today, 1 = Tomorrow (Africa/Cairo)
  timeSlot: string;
  guests: number;
  seatingZone: SeatingZone;
  customerName: string;
  customerPhone: string;
  occasion: Occasion;
  notes: string;
  status: ReservationStatus;
  source: ReservationSource;
}

const DEMO_BOOKINGS: DemoBookingSeed[] = [
  // Korba (Heliopolis) — 5 bookings
  {
    docId: "pep_demo_krb_01",
    bookingCode: "PEP-KRB-9101",
    branchId: "korba",
    dayOffset: 0,
    timeSlot: "13:30",
    guests: 3,
    seatingZone: "Indoor",
    customerName: "Karim El-Masry",
    customerPhone: "01012458891",
    occasion: "Business",
    notes: "Quiet corner table near the window for lunch meeting.",
    status: "seated",
    source: "phone",
  },
  {
    docId: "pep_demo_krb_02",
    bookingCode: "PEP-KRB-9102",
    branchId: "korba",
    dayOffset: 0,
    timeSlot: "19:30",
    guests: 4,
    seatingZone: "Outdoor Terrace",
    customerName: "Nadia Mansour",
    customerPhone: "01223984512",
    occasion: "Cheese Wheel Experience",
    notes: "Tableside Parmigiano wheel for two tagliolini orders.",
    status: "confirmed",
    source: "web",
  },
  {
    docId: "pep_demo_krb_03",
    bookingCode: "PEP-KRB-9103",
    branchId: "korba",
    dayOffset: 0,
    timeSlot: "20:30",
    guests: 6,
    seatingZone: "Outdoor Terrace",
    customerName: "Salma Abdelrahman",
    customerPhone: "01099872341",
    occasion: "Birthday",
    notes: "Birthday tiramisu with candle at dessert; high chair needed.",
    status: "pending",
    source: "web",
  },
  {
    docId: "pep_demo_krb_04",
    bookingCode: "PEP-KRB-9104",
    branchId: "korba",
    dayOffset: 1,
    timeSlot: "20:00",
    guests: 2,
    seatingZone: "Indoor",
    customerName: "Marco Bellini",
    customerPhone: "01145672209",
    occasion: "Anniversary",
    notes: "Celebrating 5 years — candlelight table if available.",
    status: "confirmed",
    source: "web",
  },
  {
    docId: "pep_demo_krb_05",
    bookingCode: "PEP-KRB-9105",
    branchId: "korba",
    dayOffset: 1,
    timeSlot: "21:30",
    guests: 4,
    seatingZone: "No Preference",
    customerName: "Tarek Nassar",
    customerPhone: "01550334478",
    occasion: "None",
    notes: "One guest is gluten-sensitive.",
    status: "pending",
    source: "phone",
  },

  // New Cairo (O1 Mall) — 5 bookings
  {
    docId: "pep_demo_nc_01",
    bookingCode: "PEP-NC-9201",
    branchId: "new_cairo",
    dayOffset: 0,
    timeSlot: "14:00",
    guests: 4,
    seatingZone: "Outdoor Terrace",
    customerName: "Hana Farouk",
    customerPhone: "01066554421",
    occasion: "None",
    notes: "Weekend salad bar & wood-fired pizza.",
    status: "seated",
    source: "walk_in",
  },
  {
    docId: "pep_demo_nc_02",
    bookingCode: "PEP-NC-9202",
    branchId: "new_cairo",
    dayOffset: 0,
    timeSlot: "20:00",
    guests: 5,
    seatingZone: "Outdoor Terrace",
    customerName: "Alessandro Conti",
    customerPhone: "01288123409",
    occasion: "Cheese Wheel Experience",
    notes: "Hosting visiting colleagues from Milan.",
    status: "confirmed",
    source: "web",
  },
  {
    docId: "pep_demo_nc_03",
    bookingCode: "PEP-NC-9203",
    branchId: "new_cairo",
    dayOffset: 0,
    timeSlot: "22:00",
    guests: 2,
    seatingZone: "Indoor",
    customerName: "Youssef El-Sayed",
    customerPhone: "01001122994",
    occasion: "None",
    notes: "Late dinner after cinema at O1.",
    status: "pending",
    source: "web",
  },
  {
    docId: "pep_demo_nc_04",
    bookingCode: "PEP-NC-9204",
    branchId: "new_cairo",
    dayOffset: 1,
    timeSlot: "19:00",
    guests: 8,
    seatingZone: "Outdoor Terrace",
    customerName: "Dalia Sherif",
    customerPhone: "01112233445",
    occasion: "Birthday",
    notes: "Family dinner — please join two patio tables.",
    status: "confirmed",
    source: "phone",
  },
  {
    docId: "pep_demo_nc_05",
    bookingCode: "PEP-NC-9205",
    branchId: "new_cairo",
    dayOffset: 1,
    timeSlot: "21:00",
    guests: 3,
    seatingZone: "Indoor",
    customerName: "Omar El-Gamal",
    customerPhone: "01033445566",
    occasion: "Cheese Wheel Experience",
    notes: "First visit — excited to try the Cheese Wheel!",
    status: "pending",
    source: "web",
  },
];

const ACTIVE_OCCUPYING = new Set<ReservationStatus>([
  "pending",
  "confirmed",
  "seated",
  "completed",
]);

/**
 * Seeds 10 realistic Cairo demo reservations across Today & Tomorrow for both
 * Korba and New Cairo, keeping `slotControls` counts accurately synced.
 * Safe to click repeatedly: skips any demo record that already exists.
 */
export async function seedDemoBookings(): Promise<{
  created: number;
  skipped: number;
}> {
  const db = getFirebaseDb();
  if (!db || !isFirebaseConfigured) {
    throw new Error(
      "Firebase is not configured yet. Add NEXT_PUBLIC_FIREBASE_* values to .env.local first."
    );
  }

  const today = getCairoNow().date;
  const tomorrow = addDaysToDateKey(today, 1);

  let created = 0;
  let skipped = 0;

  for (const seed of DEMO_BOOKINGS) {
    const targetDate = seed.dayOffset === 0 ? today : tomorrow;
    const resRef = doc(db, "reservations", seed.docId);
    const slotRef = doc(db, "slotControls", `${seed.branchId}_${targetDate}`);

    await runTransaction(db, async (transaction) => {
      const [resSnap, slotSnap] = await Promise.all([
        transaction.get(resRef),
        transaction.get(slotRef),
      ]);

      if (resSnap.exists()) {
        skipped += 1;
        return;
      }

      transaction.set(resRef, {
        id: seed.docId,
        bookingCode: seed.bookingCode,
        branchId: seed.branchId,
        date: targetDate,
        timeSlot: seed.timeSlot,
        guests: seed.guests,
        seatingZone: seed.seatingZone,
        customerName: seed.customerName,
        customerPhone: seed.customerPhone,
        occasion: seed.occasion,
        notes: seed.notes,
        status: seed.status,
        source: seed.source,
        createdAt: serverTimestamp(),
        isDemo: true,
      });

      if (ACTIVE_OCCUPYING.has(seed.status)) {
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

        bookedBySlot[seed.timeSlot] =
          Math.max(0, Number(bookedBySlot[seed.timeSlot] ?? 0)) + seed.guests;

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

      created += 1;
    });
  }

  return { created, skipped };
}

/**
 * Safely deletes all reservations marked `isDemo == true` and decrements
 * their guest counts from `slotControls` atomically. Real bookings are untouched.
 */
export async function clearDemoBookings(): Promise<{
  deleted: number;
  seatsReleased: number;
}> {
  const db = getFirebaseDb();
  if (!db || !isFirebaseConfigured) {
    throw new Error(
      "Firebase is not configured yet. Add NEXT_PUBLIC_FIREBASE_* values to .env.local first."
    );
  }

  const demoQuery = query(
    collection(db, "reservations"),
    where("isDemo", "==", true)
  );
  const snapshot = await getDocs(demoQuery);

  let deleted = 0;
  let seatsReleased = 0;

  for (const docSnap of snapshot.docs) {
    const resRef = doc(db, "reservations", docSnap.id);

    await runTransaction(db, async (transaction) => {
      const freshSnap = await transaction.get(resRef);
      if (!freshSnap.exists()) return;

      const data = freshSnap.data();
      if (data.isDemo !== true) return;

      const branchId = data.branchId === "new_cairo" ? "new_cairo" : "korba";
      const date = String(data.date ?? "");
      const timeSlot = String(data.timeSlot ?? "");
      const guests = Math.max(0, Number(data.guests ?? 0));
      const status = String(data.status ?? "pending") as ReservationStatus;

      if (date && timeSlot && ACTIVE_OCCUPYING.has(status) && guests > 0) {
        const slotRef = doc(db, "slotControls", `${branchId}_${date}`);
        const slotSnap = await transaction.get(slotRef);

        if (slotSnap.exists()) {
          const slotData = slotSnap.data();
          const bookedBySlot: Record<string, number> = {
            ...((slotData.bookedBySlot as Record<string, number>) ?? {}),
          };
          const currentBooked = Math.max(
            0,
            Number(bookedBySlot[timeSlot] ?? 0)
          );
          const nextBooked = Math.max(0, currentBooked - guests);
          seatsReleased += currentBooked - nextBooked;
          bookedBySlot[timeSlot] = nextBooked;

          transaction.set(slotRef, { bookedBySlot }, { merge: true });
        }
      }

      transaction.delete(resRef);
      deleted += 1;
    });
  }

  return { deleted, seatsReleased };
}
