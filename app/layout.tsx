import type { Metadata } from "next";
import localFont from "next/font/local";
import { GeistMono } from "geist/font/mono";
import { GeistPixelSquare } from "geist/font/pixel/square";
import "../src/hallmark.css";
import "../src/editorial.css";
import "../src/v2/v2.css";
// Loaded last: the site-wide design layer (type scale, buttons, header without the summit banner).
import "../src/site.css";
// The 2026-12 design system: tokens, fonts, dark theme, primitives. Must stay last.
import "../src/system.css";
import "../src/system/dark.css";
// Light-mode overrides for the dark pages (html[data-pref="light"], set by the theme toggle). Must follow dark.css.
import "../src/system/light-pref.css";
import "../src/system/reading-text.css";
import "../src/system/legacy-cleanup.css";

// Text and headings: Plus Jakarta Sans (OFL), served from the site itself via the @fontsource-variable package.
// Upright file only: the site uses italics in a handful of places, where the browser slants it, saving a 29 KB download on every page.
const jakarta = localFont({
  src: [
    { path: "../node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2", weight: "200 800", style: "normal" },
  ],
  variable: "--font-jakarta",
  display: "swap",
  fallback: ["Segoe UI", "system-ui", "sans-serif"],
});

// Homepage (and site default) text. Page, OG and Twitter share these so they cannot drift apart.
const HOME_TITLE = "ARIA | Math practice with hints, not answers";
const HOME_DESCRIPTION =
  "Practice math problems step by step with guided hints, and create room links for tutoring sessions.";

export const metadata: Metadata = {
  metadataBase: new URL("https://aria-learning.org"),
  icons: { icon: "/brand/aria-app-icon.svg", apple: "/brand/aria-app-icon.svg" },
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  applicationName: "ARIA Research Initiative",
  openGraph: {
    type: "website",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    siteName: "ARIA Research Initiative",
    images: [{ url: "/og/aria-home.png", width: 1200, height: 630, alt: "ARIA Research Initiative: When should a math tutor stay quiet?" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og/aria-home.png"],
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
};

// Runs before first paint: applies a stored light preference so dark pages never flash dark first.
const THEME_SCRIPT = `try{if(localStorage.getItem("aria-theme")==="light")document.documentElement.dataset.pref="light"}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${GeistMono.variable} ${GeistPixelSquare.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
