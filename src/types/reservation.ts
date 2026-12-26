import type { Timestamp } from "firebase/firestore";

export type BranchId = "korba" | "new_cairo";

export type SeatingZone = "Indoor" | "Outdoor Terrace" | "No Preference";

export type Occasion =
  | "None"
  | "Birthday"
  | "Anniversary"
  | "Business"
  | "Cheese Wheel Experience";

export type ReservationStatus =
  | "pending"
  | "confirmed"
  | "seated"
  | "completed"
  | "no_show"
  | "cancelled";

export type ReservationSource = "web" | "phone" | "walk_in";

export interface Reservation {
  id: string;
  bookingCode: string; // e.g., PEP-KRB-4821 or PEP-NC-4821
  branchId: BranchId;
  date: string; // YYYY-MM-DD (Cairo local date)
  timeSlot: string; // 24-hour HH:mm (e.g., "20:00")
  guests: number;
  seatingZone: SeatingZone;
  customerName: string;
  customerPhone: string; // Normalized Egyptian mobile number (e.g., 01010101342)
  occasion: Occasion;
  notes: string;
  status: ReservationStatus;
  source: ReservationSource;
  createdAt: Timestamp | string;
  /** True only for pitch/demo records created via the Owner Demo Tools */
  isDemo?: boolean;
}

export interface SlotControl {
  bookedBySlot: Record<string, number>;
  blockedSlots: string[];
  customCapacity: number | null;
  isClosedAllDay: boolean;
}

export interface BranchSettings {
  defaultSlotCapacity?: number;
  lastSeatingTime?: string; // HH:mm
  openingTime?: string; // HH:mm
  slotIntervalMinutes?: number;
  largeGroupThreshold?: number;
  isAcceptingBookings?: boolean;
}

export type SlotAvailabilityStatus =
  | "available"
  | "few_left"
  | "full"
  | "blocked"
  | "past"
  | "closed";

export interface TimeSlotAvailability {
  timeSlot: string; // HH:mm
  label: string; // e.g., "8:00 PM"
  capacity: number;
  booked: number;
  remaining: number;
  status: SlotAvailabilityStatus;
  selectable: boolean;
}

export interface DayAvailability {
  branchId: BranchId;
  date: string;
  capacity: number;
  isClosedAllDay: boolean;
  isAcceptingBookings: boolean;
  slots: TimeSlotAvailability[];
  /** True when Firestore credentials are not yet configured locally */
  isLocalPreview: boolean;
}

export interface CreateReservationInput {
  branchId: BranchId;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:mm
  guests: number;
  seatingZone: SeatingZone;
  customerName: string;
  customerPhone: string;
  occasion: Occasion;
  notes: string;
}
