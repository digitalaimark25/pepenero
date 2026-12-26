import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant-garamond",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://pepenero.eg";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Pepenero Ristorante Italiano | Authentic Italian Dining in Cairo",
    template: "%s | Pepenero Ristorante Italiano",
  },
  description:
    "Upscale authentic Italian dining in Korba (Heliopolis) and New Cairo (O1 Mall). Homemade pasta, wood-fired pizza, weekend salad bar, and our signature tableside Cheese Wheel experience.",
  keywords: [
    "Pepenero",
    "Pepenero Cairo",
    "Ristorante Italiano",
    "Italian restaurant Korba",
    "Italian restaurant New Cairo",
    "O1 Mall restaurants",
    "Cheese Wheel pasta Cairo",
    "Wood-fired pizza Cairo",
    "Reserve Pepenero",
  ],
  openGraph: {
    title: "Pepenero Ristorante Italiano — Cairo",
    description:
      "Authentic Italian craft in the heart of Cairo — Korba (Heliopolis) & New Cairo (O1 Mall). Reserve your table online.",
    siteName: "Pepenero Ristorante Italiano",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/images/og-cover.png",
        width: 1200,
        height: 630,
        alt: "Pepenero Ristorante Italiano — Korba & New Cairo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pepenero Ristorante Italiano — Cairo",
    description:
      "Homemade pasta, wood-fired pizza & our signature tableside Cheese Wheel in Korba and New Cairo.",
    images: ["/images/og-cover.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorantGaramond.variable} ${plusJakartaSans.variable}`}
    >
      <body className="bg-espresso text-parchment font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
