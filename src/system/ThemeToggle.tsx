"use client";

import { useEffect, useState } from "react";

/** Light/dark switch for the dark marketing pages. The choice lives on <html data-pref="light"> (set before paint by the
 *  inline script in app/layout.tsx) and in localStorage "aria-theme"; CSS in src/system/light-pref.css does the rest, so
 *  the server-rendered data-theme never changes and hydration stays clean. Light-only pages hide the button in CSS. */
export const THEME_KEY = "aria-theme";

function readLight() {
  return typeof document !== "undefined" && document.documentElement.dataset.pref === "light";
}

export default function ThemeToggle({ className = "" }: { className?: string }) {
  // Starts as dark on the server and first client render; the real value is read after mount (no mismatch).
  const [light, setLight] = useState(false);

  useEffect(() => {
    setLight(readLight());
    const sync = () => setLight(readLight());
    window.addEventListener("aria-theme-change", sync);
    return () => window.removeEventListener("aria-theme-change", sync);
  }, []);

  const flip = () => {
    const next = !readLight();
    const apply = () => {
      const root = document.documentElement;
      if (next) root.dataset.pref = "light";
      else delete root.dataset.pref;
      try { localStorage.setItem(THEME_KEY, next ? "light" : "dark"); } catch { /* storage may be blocked */ }
      window.dispatchEvent(new Event("aria-theme-change"));
    };
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!doc.startViewTransition || reduce) return apply();
    const root = document.documentElement;
    root.classList.add("theme-vt");
    doc.startViewTransition(apply).finished.finally(() => root.classList.remove("theme-vt"));
  };

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`.trim()}
      aria-label={light ? "Switch to dark theme" : "Switch to light theme"}
      onClick={flip}
    >
      {/* Both icons are drawn; CSS shows the moon in light mode and the sun in dark mode. */}
      <svg className="theme-toggle__sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
      </svg>
      <svg className="theme-toggle__moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
      </svg>
    </button>
  );
}
