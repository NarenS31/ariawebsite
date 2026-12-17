import localFont from "next/font/local";

/** Geist Pixel Square, declared as the geist package does (same variable, weight and fallbacks) but from the Latin-only file;
 *  the rest of its glyphs come from "ARIA Geist Pixel Square Ext" (src/fonts/fonts-ext.css). It lives here rather than in
 *  app/layout.tsx because only .sys-num draws it (the home preloader counter, the ARIA-Pace scene, /system), so only the pages
 *  that import it download and preload it. Put `pixelFontScope` on a wrapper of every .sys-num on such a page. */
const geistPixelSquare = localFont({
  src: "./GeistPixel-Square.latin.woff2",
  variable: "--font-geist-pixel-square",
  weight: "500",
  fallback: ["ARIA Geist Pixel Square Ext", "Geist Mono", "ui-monospace", "SFMono-Regular", "Roboto Mono", "Menlo", "Monaco", "Liberation Mono", "DejaVu Sans Mono", "Courier New", "monospace"],
  adjustFontFallback: false,
});

/** Sets --font-geist-pixel-square, and .sys-pixel re-derives --font-pixel from it there (src/system.css). */
export const pixelFontScope = `${geistPixelSquare.variable} sys-pixel`;
