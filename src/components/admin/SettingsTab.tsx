"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Loader2,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { clearDemoBookings, seedDemoBookings } from "@/lib/demoSeeder";
import type { StaffProfile } from "@/types/staff";

interface SettingsTabProps {
  profile: StaffProfile;
  onToast: (message: string, tone?: "gold" | "error") => void;
}

export function SettingsTab({ profile, onToast }: SettingsTabProps) {
  const [seeding, setSeeding] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [lastResult, setLastResult] = useState<string | null>(null);

  const isExactOwnerEmail =
    profile.email.trim().toLowerCase() === "owner@pepenero.eg";

  const handleSeed = async () => {
    setSeeding(true);
    setLastResult(null);
    setConfirmClear(false);
    try {
      const { created, skipped } = await seedDemoBookings();
      const msg =
        created > 0
          ? `Seeded ${created} realistic demo bookings across Korba & New Cairo (Today & Tomorrow)${
              skipped > 0 ? ` · ${skipped} already present` : ""
            }.`
          : `All ${skipped} demo bookings are already seeded in Firestore.`;
      setLastResult(msg);
      onToast(msg);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to seed demo bookings.";
      onToast(msg, "error");
    } finally {
      setSeeding(false);
    }
  };

  const handleClear = async () => {
    setClearing(true);
    setLastResult(null);
    try {
      const { deleted, seatsReleased } = await clearDemoBookings();
      const msg =
        deleted > 0
          ? `Cleared ${deleted} demo bookings and released ${seatsReleased} seats in slotControls. Real bookings remain untouched.`
          : "No demo bookings were found to clear.";
      setLastResult(msg);
      setConfirmClear(false);
      onToast(msg);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to clear demo bookings.";
      onToast(msg, "error");
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Account Summary */}
      <div className="rounded-sm border border-warm bg-surface p-6">
        <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">
          <ShieldCheck className="h-3.5 w-3.5" />
          Account &amp; Branch Scope
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium text-parchment">
          Portal Settings
        </h2>
        <dl className="mt-5 grid gap-4 border-t border-warm pt-5 text-xs sm:grid-cols-3">
          <div>
            <dt className="uppercase tracking-[0.18em] text-muted">
              Signed-in Account
            </dt>
            <dd className="mt-1 font-mono text-parchment">{profile.email}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-[0.18em] text-muted">Role</dt>
            <dd className="mt-1 font-medium capitalize text-gold">
              {profile.role}
            </dd>
          </div>
          <div>
            <dt className="uppercase tracking-[0.18em] text-muted">
              Branch Access
            </dt>
            <dd className="mt-1 font-medium text-parchment">
              {profile.branchAccess === "all"
                ? "All Branches (Korba & New Cairo)"
                : profile.branchAccess === "new_cairo"
                ? "New Cairo — O1 Mall"
                : "Korba — Heliopolis"}
            </dd>
          </div>
        </dl>
      </div>

      {/* Discreet Owner-Only Demo Tools */}
      {isExactOwnerEmail && (
        <section className="rounded-sm border border-warm-strong bg-surface p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">
                <Database className="h-3.5 w-3.5" />
                Demo Tools · Owner Only
              </p>
              <h3 className="mt-2 font-serif text-2xl font-medium text-parchment">
                Client Pitch Data Seeder
              </h3>
              <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-muted">
                Populate 10 realistic Cairo reservations across{" "}
                <strong className="text-parchment/85">Korba</strong> and{" "}
                <strong className="text-parchment/85">New Cairo</strong> (Today
                &amp; Tomorrow, 1:30 PM – 10:00 PM) with Indoor/Terrace seating,
                Birthday &amp; Cheese Wheel notes, and mixed statuses. Every
                seeded document is tagged{" "}
                <code className="rounded bg-espresso px-1.5 py-0.5 font-mono text-[10px] text-gold">
                  isDemo: true
                </code>{" "}
                and synced accurately with{" "}
                <code className="rounded bg-espresso px-1.5 py-0.5 font-mono text-[10px] text-gold">
                  slotControls
                </code>
                .
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              type="button"
              disabled={seeding || clearing}
              onClick={() => void handleSeed()}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-sm bg-gold px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-espresso transition-colors hover:bg-gold-soft disabled:cursor-wait disabled:opacity-60"
            >
              {seeding ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Seeding Bookings...
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  Seed Realistic Demo Bookings (Today &amp; Tomorrow)
                </>
              )}
            </button>

            {!confirmClear ? (
              <button
                type="button"
                disabled={seeding || clearing}
                onClick={() => setConfirmClear(true)}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-sm border border-rose-400/45 bg-rose-500/10 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-rose-200 transition-colors hover:bg-rose-500/20 disabled:opacity-60"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear Demo Bookings
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2 rounded-sm border border-terracotta/60 bg-terracotta/12 px-3.5 py-2">
                <span className="text-[11px] text-rose-200">
                  Remove all <code className="font-mono">isDemo</code> bookings?
                </span>
                <button
                  type="button"
                  disabled={clearing}
                  onClick={() => void handleClear()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-terracotta px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-parchment hover:bg-[#b54534] disabled:opacity-60"
                >
                  {clearing ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Trash2 className="h-3 w-3" />
                  )}
                  Confirm Clear
                </button>
                <button
                  type="button"
                  disabled={clearing}
                  onClick={() => setConfirmClear(false)}
                  className="cursor-pointer px-2 py-1 text-[11px] text-muted hover:text-parchment"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {lastResult && (
            <div className="mt-5 flex items-start gap-2.5 rounded-sm border border-gold/30 bg-surface-elevated/80 px-4 py-3 text-xs leading-relaxed text-parchment/90">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <span>{lastResult}</span>
            </div>
          )}

          <div className="mt-5 flex items-start gap-2 text-[11px] text-muted">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold/70" />
            <span>
              Clearing demo bookings only deletes records flagged{" "}
              <code className="font-mono">isDemo: true</code> and subtracts
              their exact covers from <code className="font-mono">slotControls</code>.
              Real customer reservations are never modified.
            </span>
          </div>
        </section>
      )}
    </div>
  );
}
