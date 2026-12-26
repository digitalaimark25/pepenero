import { SITE_MEDIA } from "@/config/media";
import type { BranchId, Occasion, SeatingZone } from "@/types/reservation";

export interface BranchZoneOption {
  value: SeatingZone;
  label: string;
  shortLabel: string;
  description: string;
}

export interface BranchConfig {
  id: BranchId;
  codePrefix: "KRB" | "NC";
  name: string;
  district: string;
  displayName: string;
  address: string;
  hoursLabel: string;
  /** 24-hour HH:mm opening time (Africa/Cairo) */
  openingTime: string;
  /** 24-hour HH:mm last seating time (Africa/Cairo) */
  lastSeatingTime: string;
  /** Interval between seating slots in minutes */
  slotIntervalMinutes: number;
  /** Default total guest capacity per 30-minute slot */
  defaultSlotCapacity: number;
  /** Threshold at or below which a slot displays "Few seats left" */
  lowAvailabilityThreshold: number;
  /** Threshold above which we show a large-party confirmation notice */
  largeGroupThreshold: number;
  phone: string;
  phoneHref: string;
  /** International digits only for wa.me links */
  whatsappNumber: string;
  seatingSummary: string;
  seatingZones: BranchZoneOption[];
  parkingNote: string;
  atmosphere: string;
  mapsUrl: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
}

export const CAIRO_TIMEZONE = "Africa/Cairo";
export const GRACE_PERIOD_MINUTES = 15;

export const OCCASION_OPTIONS: {
  value: Occasion;
  label: string;
  highlight?: boolean;
}[] = [
  { value: "None", label: "Casual Dining" },
  { value: "Birthday", label: "Birthday" },
  { value: "Anniversary", label: "Anniversary" },
  { value: "Business", label: "Business Dinner" },
  {
    value: "Cheese Wheel Experience",
    label: "Cheese Wheel Request",
    highlight: true,
  },
];

export const BRANCH_CONFIG: Record<BranchId, BranchConfig> = {
  korba: {
    id: "korba",
    codePrefix: "KRB",
    name: "Korba",
    district: "Heliopolis",
    displayName: "Korba — Heliopolis",
    address: "18 Baghdad St, Korba, Heliopolis",
    hoursLabel: "Open Daily 12:00 PM – 12:00 AM",
    openingTime: "12:00",
    lastSeatingTime: "23:00",
    slotIntervalMinutes: 30,
    defaultSlotCapacity: 24,
    lowAvailabilityThreshold: 6,
    largeGroupThreshold: 10,
    phone: "010 10101342",
    phoneHref: "tel:+201010101342",
    whatsappNumber: "201010101342",
    seatingSummary: "Indoor Dining & Korba Terrace",
    seatingZones: [
      {
        value: "Indoor",
        label: "Indoor Dining",
        shortLabel: "Indoor",
        description: "Warm candlelit main room inside the historic arcade.",
      },
      {
        value: "Outdoor Terrace",
        label: "Outdoor Terrace",
        shortLabel: "Korba Terrace",
        description: "Breezy open-air tables overlooking Baghdad Street.",
      },
      {
        value: "No Preference",
        label: "No Preference",
        shortLabel: "Any Zone",
        description: "Best available table upon arrival.",
      },
    ],
    parkingNote:
      "Korba street parking can be busy — we honor a 15-minute grace period.",
    atmosphere:
      "Tucked among Heliopolis's historic arcades, offering intimate candlelit tables and a breezy evening terrace.",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Pepenero+18+Baghdad+St+Korba+Heliopolis+Cairo",
    image: SITE_MEDIA.korbaBranch,
    imageAlt:
      "Warm intimate dining room with lush greenery and amber lighting reflecting Pepenero Korba",
    ctaLabel: "Reserve Korba",
  },
  new_cairo: {
    id: "new_cairo",
    codePrefix: "NC",
    name: "New Cairo",
    district: "O1 Mall",
    displayName: "New Cairo — O1 Mall",
    address: "10b Mohammed Nagib Axis (O1 Mall), New Cairo",
    hoursLabel: "Open Daily 12:00 PM – 12:00 AM",
    openingTime: "12:00",
    lastSeatingTime: "23:00",
    slotIntervalMinutes: 30,
    defaultSlotCapacity: 24,
    lowAvailabilityThreshold: 6,
    largeGroupThreshold: 10,
    phone: "010 03329929",
    phoneHref: "tel:+201003329929",
    whatsappNumber: "201003329929",
    seatingSummary: "Indoor Dining & Outdoor Patio",
    seatingZones: [
      {
        value: "Indoor",
        label: "Indoor Dining",
        shortLabel: "Indoor",
        description: "Contemporary dining room with warm ambient lighting.",
      },
      {
        value: "Outdoor Terrace",
        label: "Outdoor Patio",
        shortLabel: "Outdoor Patio",
        description: "Evening terrace seating at O1 Mall courtyard.",
      },
      {
        value: "No Preference",
        label: "No Preference",
        shortLabel: "Any Zone",
        description: "Best available table upon arrival.",
      },
    ],
    parkingNote: "Ample mall & valet parking available.",
    atmosphere:
      "Spacious contemporary elegance in the heart of New Cairo, designed for unhurried dinners and lively patio evenings.",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Pepenero+O1+Mall+Mohammed+Nagib+Axis+New+Cairo",
    image: SITE_MEDIA.newCairoBranch,
    imageAlt:
      "Upscale contemporary evening dining room with warm pendant lights reflecting Pepenero New Cairo",
    ctaLabel: "Reserve New Cairo",
  },
};

export const BRANCH_LIST: BranchConfig[] = [
  BRANCH_CONFIG.korba,
  BRANCH_CONFIG.new_cairo,
];

export function getBranchConfig(branchId: BranchId): BranchConfig {
  return BRANCH_CONFIG[branchId] ?? BRANCH_CONFIG.korba;
}

export function getZoneDisplayLabel(
  branchId: BranchId,
  zone: SeatingZone
): string {
  const match = getBranchConfig(branchId).seatingZones.find(
    (item) => item.value === zone
  );
  return match?.label ?? zone;
}
