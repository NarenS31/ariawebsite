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
// Card into page: going from a /research "Technical details" card to its page, the card's title morphs into that
// page's heading (and back again). Both get one view-transition name just for that navigation (pageswap on the old page,
// pagereveal on the new one; both must be registered before first render, hence inline here). Browsers without
// cross-document view transitions keep the normal fade.
const CARD_VT_SCRIPT = `(function(){if(!("onpagereveal" in window))return;var N="rtitle",T=["/pace","/research/results","/research/limitations","/methodology","/research/background","/research/api"],last=null;
function p(u){try{return new URL(u,location.href).pathname.replace(/\\/$/,"")||"/"}catch(e){return""}}
function card(path){if(last&&p(last.href)===path)return last.querySelector("strong");var a=document.querySelectorAll(".rcards a");for(var i=0;i<a.length;i++)if(p(a[i].href)===path)return a[i].querySelector("strong");return null}
function pick(here,other){if(here==="/research"&&T.indexOf(other)>-1)return card(other);if(other==="/research"&&T.indexOf(here)>-1)return document.querySelector("main h1");return null}
function clear(){var e=document.querySelectorAll("[data-vt-card]");for(var i=0;i<e.length;i++){e[i].style.viewTransitionName="";e[i].removeAttribute("data-vt-card")}}
function tag(el,vt){if(!el||!vt)return;el.style.viewTransitionName=N;el.setAttribute("data-vt-card","");vt.finished.finally(clear)}
document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest(".rcards a");last=a||null},true);
addEventListener("pageswap",function(e){clear();if(!e.viewTransition||!e.activation||!e.activation.entry)return;tag(pick(p(location.href),p(e.activation.entry.url)),e.viewTransition)});
addEventListener("pagereveal",function(e){clear();var f=window.navigation&&navigation.activation&&navigation.activation.from;if(!e.viewTransition||!f||!f.url)return;
var here=p(location.href),other=p(f.url);if(here==="/research"&&T.indexOf(other)>-1){var go=function(){tag(card(other),e.viewTransition)};if(document.querySelector(".rcards"))go();else document.addEventListener("DOMContentLoaded",go,{once:true})}else if(other==="/research"&&T.indexOf(here)>-1){if(document.querySelector("main h1"))tag(document.querySelector("main h1"),e.viewTransition);else document.addEventListener("DOMContentLoaded",function(){tag(document.querySelector("main h1"),e.viewTransition)},{once:true})}})})()`;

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
        <script dangerouslySetInnerHTML={{ __html: CARD_VT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
