import Link from "next/link";
import { Lock, Mail, Phone } from "lucide-react";
import { BRAND_MEDIA } from "@/config/media";
import { BRANCHES, RESTAURANT_CONFIG } from "@/config/restaurant";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-warm bg-espresso text-parchment">
      <div className="mx-auto max-w-7xl px-5 pb-12 pt-16 sm:px-8 md:pt-20 lg:px-12">
        <div className="grid gap-10 md:gap-12 lg:grid-cols-12">
          {/* Brand & Official Social Column */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              aria-label="Pepenero Ristorante Italiano — Back to top"
              className="inline-block"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={BRAND_MEDIA.logoLight}
                alt="Pepenero Ristorante Italiano"
                className="h-10 w-auto object-contain md:h-12"
              />
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">
              Authentic Italian craft in the heart of Cairo — handmade pasta,
              wood-fired pizza, weekend salad bar, and our signature tableside
              Cheese Wheel.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 text-xs font-medium tracking-[0.14em]">
              <a
                href={RESTAURANT_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-2.5 text-gold transition-colors hover:text-gold-soft"
              >
                <InstagramIcon className="h-4 w-4 shrink-0" />
                <span>{RESTAURANT_CONFIG.instagramHandle}</span>
              </a>
              <a
                href={RESTAURANT_CONFIG.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-2.5 text-gold transition-colors hover:text-gold-soft"
              >
                <FacebookIcon className="h-4 w-4 shrink-0" />
                <span>{RESTAURANT_CONFIG.facebookHandle}</span>
              </a>
              <a
                href={RESTAURANT_CONFIG.emailUrl}
                className="inline-flex w-fit items-center gap-2.5 text-muted transition-colors hover:text-gold"
              >
                <Mail className="h-4 w-4 shrink-0 text-gold/80" />
                <span>{RESTAURANT_CONFIG.email}</span>
              </a>
            </div>
          </div>

          {/* Branch Addresses */}
          <div className="grid gap-8 sm:grid-cols-2 lg:col-span-6">
            {BRANCHES.map((branch) => (
              <div key={branch.id} className="space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold">
                  {branch.name} — {branch.district}
                </p>
                <p className="text-sm leading-relaxed text-parchment/85">
                  {branch.address}
                </p>
                <p className="text-xs leading-relaxed text-muted">
                  {branch.hours}
                </p>
                <a
                  href={branch.phoneHref}
                  className="inline-flex items-center gap-2 pt-1 text-xs font-medium text-parchment/90 transition-colors hover:text-gold"
                >
                  <Phone className="h-3.5 w-3.5 text-gold/80" />
                  <span>{branch.phone}</span>
                </a>
              </div>
            ))}
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2">
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.26em] text-gold">
              Explore
            </p>
            <ul className="space-y-3 text-xs uppercase tracking-[0.18em] text-muted">
              <li>
                <Link
                  href="/#experience"
                  className="transition-colors hover:text-parchment"
                >
                  Experience
                </Link>
              </li>
              <li>
                <Link
                  href="/#signatures"
                  className="transition-colors hover:text-parchment"
                >
                  Menu
                </Link>
              </li>
              <li>
                <Link
                  href="/#branches"
                  className="transition-colors hover:text-parchment"
                >
                  Branches
                </Link>
              </li>
              <li>
                <Link
                  href="/#reserve"
                  className="transition-colors hover:text-parchment"
                >
                  Reserve
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Quiet Staff Portal Link */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-warm pt-8 text-xs text-muted sm:flex-row">
          <p>
            © 2026 {RESTAURANT_CONFIG.name} {RESTAURANT_CONFIG.subtitle}. All
            rights reserved.
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 tracking-[0.16em] text-muted/80 transition-colors hover:text-gold"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Staff Login</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
