import type { Metadata } from "next";
import localFont from "next/font/local";
import { HOME_DESCRIPTION, HOME_IMAGE, HOME_TITLE, SITE_NAME } from "../src/shareMeta";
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
// Progressive disclosure rows (<More>) on the long pages.
import "../src/system/disclosure.css";
// Figure 1b on /pace (the threshold slider in 3D).
import "../src/system/threshold3d.css";
import "../src/fonts/fonts-ext.css";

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

// Geist Mono, as the geist package declares it (same variable, weights and fallbacks), but from a Latin-only file: about half
// the bytes on every page. Its other glyphs come from the "Ext" face in src/fonts/fonts-ext.css, listed first among the
// fallbacks, so the browser fetches it only for text that needs it. Geist Pixel Square is declared by the pages that draw it
// (src/fonts/pixel.ts), so the rest of the site no longer downloads it.
const geistMono = localFont({
  src: "../src/fonts/GeistMono-Variable.latin.woff2",
  variable: "--font-geist-mono",
  adjustFontFallback: false,
  fallback: ["ARIA Geist Mono Ext", "ui-monospace", "SFMono-Regular", "Roboto Mono", "Menlo", "Monaco", "Liberation Mono", "DejaVu Sans Mono", "Courier New", "monospace"],
  weight: "100 900",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://aria-learning.org"),
  icons: { icon: "/brand/aria-app-icon.svg", apple: "/brand/aria-app-icon.svg" },
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    siteName: SITE_NAME,
    images: [{ url: HOME_IMAGE.url, width: 1200, height: 630, alt: HOME_IMAGE.alt }],
  },
  twitter: {
    card: "summary_large_image",
    images: [HOME_IMAGE.url],
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
};

// Runs before first paint: applies a stored light preference so dark pages never flash dark first.
// It also adds a theme-color meta (Safari's bar tint) that follows the page's ground: a first guess from the path and the
// preference, then html's computed background once the page is parsed and whenever the theme toggle flips
// (src/system/dark.css sets that background). Light-only pages (/practice, /tutor, /study) stay white. The meta is made
// here rather than rendered by React, so hydration never sees its changed content (React would add a second one).
const THEME_SCRIPT = `(function(){var d=document.documentElement;d.dataset.js="";try{if(localStorage.getItem("aria-theme")==="light")d.dataset.pref="light"}catch(e){}
var m=document.createElement("meta");m.name="theme-color";document.head.appendChild(m);
m.content=/^\\/(practice|tutor|study)(\\/|$)/.test(location.pathname)?"#ffffff":d.dataset.pref==="light"?"#fbfbfa":"#08090a";
var s=function(){var c=getComputedStyle(d).backgroundColor;if(/^rgb/.test(c))m.content=c};
document.addEventListener("DOMContentLoaded",s);addEventListener("aria-theme-change",s);addEventListener("pageshow",s)})()`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
