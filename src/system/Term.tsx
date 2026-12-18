"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { GLOSSARY, type GlossaryKey } from "../glossary";

/** A term with a one-line definition: dotted underline; the definition shows on hover, on keyboard focus, or on tap
 *  (touch). Screen readers get it as the button's description. Escape or a tap elsewhere closes it. The visible text is
 *  the children, unchanged. Without JavaScript it still shows on hover and focus (CSS). */
export function Term({ k, children }: { k: GlossaryKey; children: ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDoc); document.removeEventListener("keydown", onKey); };
  }, [open]);

  // Keep the bubble inside the viewport: shift it left/right by however much it would overflow.
  const place = () => {
    const tip = tipRef.current; if (!tip) return;
    tip.style.setProperty("--term-shift", "0px");
    const r = tip.getBoundingClientRect(), pad = 12;
    const over = r.right - (window.innerWidth - pad), under = pad - r.left;
    tip.style.setProperty("--term-shift", `${over > 0 ? -over : under > 0 ? under : 0}px`);
  };

  return (
    <span className={open ? "term is-open" : "term"} ref={ref} onPointerEnter={place} onFocus={place}>
      <button type="button" className="term__btn" aria-describedby={id} aria-expanded={open}
        onClick={() => { place(); setOpen((v) => !v); }}>{children}</button>
      <span className="term__tip" role="tooltip" id={id} ref={tipRef}>{GLOSSARY[k]}</span>
    </span>
  );
}
