"use client";

import { useEffect } from "react";

const WRAPS = ".table-wrap, .methodology-table-wrap";

/** Wide tables scroll sideways inside their own focusable region (on phones mostly). Like the research tab row
 *  (src/research/ResearchNav.tsx), mark the edge that has more columns beyond it with data-fade-start / data-fade-end;
 *  src/system/dark.css draws the fade. Renders nothing; without JavaScript the tables simply scroll. */
export function TableFades() {
  useEffect(() => {
    const wraps = Array.from(document.querySelectorAll<HTMLElement>(WRAPS));
    if (!wraps.length) return;
    const update = (el: HTMLElement) => {
      const max = el.scrollWidth - el.clientWidth;
      el.dataset.fadeStart = String(max > 1 && el.scrollLeft > 1);
      el.dataset.fadeEnd = String(max > 1 && el.scrollLeft < max - 1);
    };
    const onScroll = (e: Event) => update(e.currentTarget as HTMLElement);
    // Size changes (rotation, fonts arriving, a disclosure opening) can add or remove the overflow.
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver((entries) => entries.forEach((en) => { const w = (en.target as HTMLElement).closest<HTMLElement>(WRAPS); if (w) update(w); }));
    wraps.forEach((el) => {
      update(el);
      el.addEventListener("scroll", onScroll, { passive: true });
      ro?.observe(el);
      const table = el.querySelector("table");
      if (table) ro?.observe(table);
    });
    const onResize = () => wraps.forEach(update);
    window.addEventListener("resize", onResize);
    return () => {
      wraps.forEach((el) => el.removeEventListener("scroll", onScroll));
      ro?.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, []);
  return null;
}
