"use client";

import { useEffect, useState, type ReactNode } from "react";
import { MoreChevron } from "./More";

/** The heading of a section whose detail sits in <More id={controls}> further down (with a lead paragraph between):
 *  a button holding the heading's own text and a chevron, which opens and closes that <details>. Its ::after covers
 *  the surrounding .more-row, so the eyebrow and heading row is one tap target. */
export function MoreToggle({ controls, children }: { controls: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const d = document.getElementById(controls);
    if (!(d instanceof HTMLDetailsElement)) return;
    const sync = () => setOpen(d.open);
    sync();
    d.addEventListener("toggle", sync);
    return () => d.removeEventListener("toggle", sync);
  }, [controls]);
  return (
    <button
      type="button"
      className="more__btn"
      aria-expanded={open}
      aria-controls={controls}
      onClick={() => {
        const d = document.getElementById(controls);
        if (d instanceof HTMLDetailsElement) d.open = !d.open;
      }}
    >
      <span className="more__btn-text">{children}</span>
      <MoreChevron />
    </button>
  );
}
