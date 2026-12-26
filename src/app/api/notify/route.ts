import { NextResponse } from "next/server";
import { getBranchConfig, getZoneDisplayLabel } from "@/config/branches";
import {
  formatEgyptianPhone,
  formatReadableDate,
  formatTimeSlotLabel,
} from "@/lib/availability";
import type {
  BranchId,
  ReservationSource,
  SeatingZone,
} from "@/types/reservation";

interface ReservationNotifyData {
  bookingCode?: string;
  branchId?: BranchId | string;
  date?: string;
  timeSlot?: string;
  guests?: number;
  seatingZone?: SeatingZone | string;
  customerName?: string;
  customerPhone?: string;
  occasion?: string;
  notes?: string;
  source?: ReservationSource | string;
}

interface NotifyRequestBody {
  type?: string;
  reservation?: ReservationNotifyData;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatSourceLabel(source?: string): string {
  switch (source) {
    case "phone":
      return "Phone";
    case "walk_in":
      return "Walk-in";
    default:
      return "Web";
  }
}

function normalizeTelHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 11) {
    return `+2${digits}`;
  }
  if (digits.startsWith("20") && digits.length === 12) {
    return `+${digits}`;
  }
  return digits ? `+${digits}` : "";
}

function resolveAdminUrl(request: Request): string | null {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envUrl) {
    const cleaned = envUrl.replace(/\/+$/, "");
    if (cleaned.startsWith("http://") || cleaned.startsWith("https://")) {
      return `${cleaned}/admin`;
    }
  }

  const origin = request.headers.get("origin")?.trim();
  if (origin && (origin.startsWith("http://") || origin.startsWith("https://"))) {
    return `${origin.replace(/\/+$/, "")}/admin`;
  }

  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") || "https";
  if (host) {
    return `${proto}://${host}/admin`;
  }

  return null;
}

function buildTelegramHtmlMessage(
  data: Required<
    Pick<ReservationNotifyData, "bookingCode" | "branchId" | "date" | "timeSlot" | "guests" | "customerName" | "customerPhone">
  > &
    ReservationNotifyData,
  adminUrl: string | null
): string {
  const branchId: BranchId =
    data.branchId === "new_cairo" ? "new_cairo" : "korba";
  const branch = getBranchConfig(branchId);
  const branchHeader = branchId === "new_cairo" ? "NEW CAIRO" : "KORBA";

  const zoneText = getZoneDisplayLabel(
    branchId,
    (data.seatingZone as SeatingZone) || "No Preference"
  );

  const readableDate = /^\d{4}-\d{2}-\d{2}$/.test(data.date)
    ? formatReadableDate(data.date)
    : data.date;
  const readableTime = /^\d{2}:\d{2}$/.test(data.timeSlot)
    ? formatTimeSlotLabel(data.timeSlot)
    : data.timeSlot;

  const formattedPhone = data.customerPhone
    ? formatEgyptianPhone(data.customerPhone)
    : "Not provided";
  const telHref = data.customerPhone ? normalizeTelHref(data.customerPhone) : "";

  const occasion = data.occasion?.trim() || "None";
  const isCheeseWheel = occasion === "Cheese Wheel Experience";
  const notes = data.notes?.trim() || "";
  const sourceLabel = formatSourceLabel(data.source);

  const lines: string[] = [
    `<b>🍝 NEW RESERVATION — PEPENERO ${branchHeader}</b>`,
    ``,
    `<b>Code:</b> <code>${escapeHtml(data.bookingCode)}</code>`,
    `<b>Branch:</b> ${escapeHtml(branch.displayName)}`,
    `<b>Date &amp; Time:</b> ${escapeHtml(readableDate)} · ${escapeHtml(readableTime)}`,
    `<b>Party &amp; Zone:</b> ${data.guests} ${data.guests === 1 ? "Guest" : "Guests"} · ${escapeHtml(zoneText)}`,
    `<b>Guest:</b> ${escapeHtml(data.customerName)}`,
    telHref
      ? `<b>Phone:</b> <a href="tel:${escapeHtml(telHref)}">${escapeHtml(formattedPhone)}</a>`
      : `<b>Phone:</b> ${escapeHtml(formattedPhone)}`,
    `<b>Source:</b> ${escapeHtml(sourceLabel)}`,
  ];

  if (occasion !== "None") {
    lines.push(
      isCheeseWheel
        ? `<b>Occasion:</b> ✨ <b>${escapeHtml(occasion)}</b> (Prepare Parmigiano wheel)`
        : `<b>Occasion:</b> ${escapeHtml(occasion)}`
    );
  }

  if (notes) {
    lines.push(`<b>Notes:</b> ${escapeHtml(notes)}`);
  }

  if (adminUrl) {
    lines.push(``, `<a href="${escapeHtml(adminUrl)}">Open Host Dashboard (/admin) →</a>`);
  } else {
    lines.push(``, `Manage in Host Dashboard: /admin`);
  }

  return lines.join("\n");
}

async function sendTelegramMessage(params: {
  botToken: string;
  chatId: string;
  html: string;
}): Promise<{ chatId: string; ok: boolean; error?: string }> {
  const endpoint = `https://api.telegram.org/bot${params.botToken}/sendMessage`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: params.chatId,
      text: params.html,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    let reason = `Telegram HTTP ${response.status}`;
    try {
      const errJson = (await response.json()) as { description?: string };
      if (errJson?.description) {
        reason = errJson.description;
      }
    } catch {
      // keep HTTP status reason
    }
    return { chatId: params.chatId, ok: false, error: reason };
  }

  return { chatId: params.chatId, ok: true };
}

/**
 * POST /api/notify
 * Dispatches instant HTML notifications to the branch Telegram chat and,
 * when configured separately, a copy to the Owner chat.
 */
export async function POST(request: Request) {
  let rawBody: NotifyRequestBody & ReservationNotifyData;
  try {
    rawBody = (await request.json()) as NotifyRequestBody &
      ReservationNotifyData;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const payload: ReservationNotifyData = rawBody?.reservation ?? rawBody ?? {};
  const bookingCode = String(payload.bookingCode ?? "").trim();
  const branchId = String(payload.branchId ?? "").trim();

  if (!bookingCode || (branchId !== "korba" && branchId !== "new_cairo")) {
    return NextResponse.json(
      {
        ok: false,
        error: "Missing or invalid reservation bookingCode or branchId.",
      },
      { status: 400 }
    );
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const korbaChatId = process.env.TELEGRAM_CHAT_ID_KORBA?.trim();
  const newCairoChatId = process.env.TELEGRAM_CHAT_ID_NEW_CAIRO?.trim();
  const ownerChatId = process.env.TELEGRAM_CHAT_ID_OWNER?.trim();

  const branchChatId = branchId === "korba" ? korbaChatId : newCairoChatId;

  // Deduplicate so the owner doesn't receive double alerts if sharing a chat ID
  const targetChatIds = Array.from(
    new Set(
      [branchChatId, ownerChatId].filter(
        (id): id is string => Boolean(id && id.length > 0)
      )
    )
  );

  // Gracefully skip if Telegram environment variables are not configured yet
  if (!botToken || targetChatIds.length === 0) {
    return NextResponse.json({
      ok: true,
      skipped: true,
      reason: !botToken
        ? "TELEGRAM_BOT_TOKEN is not configured."
        : "No matching Telegram chat ID configured for this branch.",
    });
  }

  const adminUrl = resolveAdminUrl(request);
  const html = buildTelegramHtmlMessage(
    {
      bookingCode,
      branchId,
      date: String(payload.date ?? ""),
      timeSlot: String(payload.timeSlot ?? ""),
      guests: Number(payload.guests) || 1,
      seatingZone: payload.seatingZone ?? "No Preference",
      customerName: String(payload.customerName ?? "Guest").trim() || "Guest",
      customerPhone: String(payload.customerPhone ?? "").trim(),
      occasion: payload.occasion ?? "None",
      notes: payload.notes ?? "",
      source: payload.source ?? "web",
    },
    adminUrl
  );

  const results = await Promise.allSettled(
    targetChatIds.map((chatId) =>
      sendTelegramMessage({ botToken, chatId, html })
    )
  );

  const delivered = results.filter(
    (r) => r.status === "fulfilled" && r.value.ok
  ).length;
  const failed = results.length - delivered;

  return NextResponse.json({
    ok: true,
    skipped: false,
    sent: delivered,
    failed,
  });
}
