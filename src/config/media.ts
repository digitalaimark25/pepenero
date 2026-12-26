/**
 * Centralized Media Configuration — Pepenero Ristorante Italiano
 * ---------------------------------------------------------------------------
 * All photography and brand assets across the site are referenced from here.
 *
 * To swap in real Pepenero photography later:
 * 1. Drop the high-resolution image file into `public/images/`
 *    (e.g., `public/images/hero-dining.jpg`).
 * 2. Replace the Unsplash URL below with the local path
 *    (e.g., `"/images/hero-dining.jpg"`).
 *
 * Every URL currently configured below has been verified to return HTTP 200.
 */

export const BRAND_MEDIA = {
  /** Transparent dark charcoal wordmark for light parchment/cream surfaces */
  logoDark: "/images/logo-dark.png",
  /** Transparent warm parchment cream (#F5F0E6) wordmark for dark surfaces */
  logoLight: "/images/logo-light.png",
} as const;

export const SITE_MEDIA = {
  /**
   * Full-viewport Hero Background
   * Ideal shot: Wide candlelit evening dining room with warm amber glow.
   * Local swap example: "/images/hero-ambiance.jpg"
   */
  heroBackground:
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1920&q=85",

  /**
   * Signature Experience 01 — The Cheese Wheel Experience
   * Ideal shot: Tableside Parmigiano Reggiano wheel tossing warm tagliatelle.
   * Local swap example: "/images/cheese-wheel.jpg"
   */
  cheeseWheel:
    "https://images.unsplash.com/photo-1579684947550-22e945225d9a?auto=format&fit=crop&w=1400&q=85",

  /**
   * Secondary Cheese Wheel / Aged Parmigiano detail (available for future gallery)
   * Local swap example: "/images/parmigiano-wheel.jpg"
   */
  parmigianoWheelDetail:
    "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=1400&q=85",

  /**
   * Signature Experience 02 — The Weekend Salad Bar
   * Ideal shot: Lush Mediterranean antipasti, burrata, olives & seasonal greens.
   * Local swap example: "/images/salad-bar.jpg"
   */
  saladBar:
    "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1400&q=85",

  /**
   * Signature Experience 03 — Wood-Fired Craft & Family Recipes
   * Ideal shot: Blistered artisanal wood-fired pizza or glowing brick oven.
   * Local swap example: "/images/wood-fired-pizza.jpg"
   */
  woodFiredPizza:
    "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1400&q=85",

  /**
   * Homemade Pasta showcase (used in editorial story / menu preview accent)
   * Ideal shot: Fresh hand-rolled tagliatelle or pappardelle in rich ragù.
   * Local swap example: "/images/homemade-pasta.jpg"
   */
  homemadePasta:
    "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=1400&q=85",

  /**
   * Additional Menu Preview category visuals (swap independently anytime)
   */
  menuAntipasti:
    "https://images.unsplash.com/photo-1541529086526-db283c563270?auto=format&fit=crop&w=1200&q=85",
  menuPrimi:
    "https://images.unsplash.com/photo-1579684947550-22e945225d9a?auto=format&fit=crop&w=1200&q=85",
  menuSecondi:
    "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=1200&q=85",
  menuPizza:
    "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1200&q=85",
  menuDolce:
    "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=1200&q=85",

  /**
   * Branch Ambiance — Korba (Heliopolis)
   * Ideal shot: 18 Baghdad St heritage terrace with greenery & warm bistro lights.
   * Local swap example: "/images/branch-korba.jpg"
   */
  korbaBranch:
    "https://images.unsplash.com/photo-1537047902294-62a40c20a6ae?auto=format&fit=crop&w=1400&q=85",

  /**
   * Branch Ambiance — New Cairo (O1 Mall)
   * Ideal shot: Modern moody Italian dining room & outdoor patio at O1 Mall.
   * Local swap example: "/images/branch-new-cairo.jpg"
   */
  newCairoBranch:
    "https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?auto=format&fit=crop&w=1400&q=85",
} as const;

export type SiteMediaKey = keyof typeof SITE_MEDIA;
