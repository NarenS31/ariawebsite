"use client";

import { useEffect } from "react";

/** Linear-style spotlight: a soft light follows the mouse along the border of the card under it.
 *  One listener for the whole page; it only moves two CSS variables on the hovered card (.spot-card::after draws it).
 *  Mouse only; nothing under reduced motion. */
const CARDS = ".rcards a, .home-cards a, .howsc__step, .howsc__frame, .question-card, .pscene, .hdemo, .rnext a, .research-product, .api__panel, .api__key";

export function Spotlight() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, ev: PointerEvent | null = null, lastCard: HTMLElement | null = null;
    const apply = () => {
      raf = 0;
      if (!ev) return;
      const card = (ev.target as Element | null)?.closest?.(CARDS) as HTMLElement | null;
      if (lastCard && lastCard !== card) lastCard.classList.remove("is-spot");
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--sx", `${ev.clientX - r.left}px`);
        card.style.setProperty("--sy", `${ev.clientY - r.top}px`);
        card.classList.add("spot-card", "is-spot");
      }
      lastCard = card;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      ev = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onLeave = () => { lastCard?.classList.remove("is-spot"); lastCard = null; };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => { document.removeEventListener("pointermove", onMove); document.removeEventListener("pointerleave", onLeave); cancelAnimationFrame(raf); };
  }, []);
  return null;
}
