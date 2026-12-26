"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, Lock, ShieldCheck } from "lucide-react";
import { BRAND_MEDIA } from "@/config/media";
import { isFirebaseConfigured } from "@/lib/firebase";
import { mapAuthErrorMessage, signInStaff } from "@/lib/staffAuth";
import type { StaffProfile } from "@/types/staff";

interface AdminLoginGateProps {
  onSuccess: (profile: StaffProfile) => void;
}

const ROLE_HINTS = [
  { email: "owner@pepenero.eg", label: "Owner · All Branches" },
  { email: "korba@pepenero.eg", label: "Host · Korba" },
  { email: "newcairo@pepenero.eg", label: "Host · New Cairo" },
] as const;

export function AdminLoginGate({ onSuccess }: AdminLoginGateProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Please enter both your staff email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const profile = await signInStaff(email, password);
      onSuccess(profile);
    } catch (err) {
      setError(mapAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="grain-overlay flex min-h-screen flex-col items-center justify-center bg-espresso px-5 py-14 text-parchment">
      <div className="w-full max-w-md overflow-hidden rounded-sm border border-warm-strong bg-surface shadow-[0_32px_90px_rgba(0,0,0,0.6)]">
        {/* Header */}
        <div className="border-b border-warm bg-surface-elevated/60 px-7 py-8 text-center sm:px-9">
          <Link href="/" aria-label="Pepenero Home" className="inline-block">
            <Image
              src={BRAND_MEDIA.logoLight}
              alt="Pepenero Ristorante Italiano"
              width={190}
              height={65}
              priority
              className="mx-auto h-11 w-auto"
            />
          </Link>
          <div className="mx-auto mt-6 flex h-10 w-10 items-center justify-center rounded-full border border-gold/35 bg-gold/10 text-gold">
            <Lock className="h-4 w-4" />
          </div>
          <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-gold">
            Host Stand &amp; Management
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-medium text-parchment">
            Staff Portal Sign In
          </h1>
        </div>

        {/* Form Body */}
        <div className="px-7 py-7 sm:px-9 sm:py-8">
          {!isFirebaseConfigured && (
            <div className="mb-5 flex items-start gap-2.5 rounded-sm border border-gold/30 bg-surface-elevated px-4 py-3 text-xs leading-relaxed text-parchment/85">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <span>
                Firebase keys are not set yet. Copy{" "}
                <code className="font-mono text-[11px] text-gold">
                  .env.local.example
                </code>{" "}
                to <code className="font-mono text-[11px]">.env.local</code> and
                enable Email/Password Auth in Firebase Console.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="staff-email"
                className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.22em] text-gold"
              >
                Staff Email
              </label>
              <input
                id="staff-email"
                type="email"
                required
                autoComplete="email"
                placeholder="korba@pepenero.eg"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-sm border border-warm bg-espresso/70 px-4 py-3 text-sm text-parchment placeholder:text-muted/60 focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="staff-password"
                className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.22em] text-gold"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="staff-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-sm border border-warm bg-espresso/70 py-3 pl-4 pr-11 text-sm text-parchment placeholder:text-muted/60 focus:border-gold focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center text-muted transition-colors hover:text-gold"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-sm border border-terracotta/60 bg-terracotta/12 px-4 py-3 text-xs leading-relaxed text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-gold px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-espresso transition-all duration-300 hover:bg-gold-soft disabled:cursor-wait disabled:opacity-65"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                "Sign In to Dashboard"
              )}
            </button>
          </form>

          {/* Role Account Hints */}
          <div className="mt-7 border-t border-warm pt-5">
            <p className="mb-3 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-gold/80" />
              Role-Based Accounts
            </p>
            <div className="space-y-1.5">
              {ROLE_HINTS.map((hint) => (
                <button
                  key={hint.email}
                  type="button"
                  onClick={() => {
                    setEmail(hint.email);
                    setError(null);
                  }}
                  className="flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-sm border border-warm/70 bg-espresso/40 px-3.5 py-2.5 text-left text-[11px] transition-colors hover:border-gold/50 hover:bg-surface-elevated sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:py-2"
                >
                  <span className="font-mono text-parchment/90">{hint.email}</span>
                  <span className="shrink-0 text-[10px] uppercase tracking-[0.14em] text-gold">
                    {hint.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-muted transition-colors hover:text-gold"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Main Site
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
