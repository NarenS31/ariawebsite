"use client";

import { useEffect } from "react";

/** Makes links to an id inside a closed <More> (or any <details>) work: on load, on hashchange, and on a click on a
 *  same-page link whose hash is already current, open every closed <details> around the target, then scroll to it. */
export function DisclosureHash() {
  useEffect(() => {
    const reveal = (hash: string) => {
      if (!hash || hash === "#") return;
      let id = hash.slice(1);
      try { id = decodeURIComponent(id); } catch { /* keep the raw id */ }
      const target = document.getElementById(id);
      if (!target) return;
      // Some browsers (Chromium) already open the <details> on a fragment link, but scroll while it is still
      // animating from zero height, so always open any closed ancestor at full height at once and scroll here.
      const around: HTMLDetailsElement[] = [];
      for (let el = target.parentElement; el; el = el.parentElement) {
        if (el instanceof HTMLDetailsElement) {
          el.classList.add("more--instant");
          el.open = true;
          around.push(el);
        }
      }
      if (!around.length) return;
      requestAnimationFrame(() => {
        target.scrollIntoView({ block: "start" });
        requestAnimationFrame(() => around.forEach((el) => el.classList.remove("more--instant")));
      });
    };
    const onHash = () => reveal(window.location.hash);
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href^='#']");
      if (a && a.getAttribute("href") === window.location.hash) reveal(window.location.hash);
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick);
    };
  }, []);
  return null;
}
