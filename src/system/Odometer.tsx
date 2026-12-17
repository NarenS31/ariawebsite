"use client";

import { useLayoutEffect, useRef, useState } from "react";

/** A number whose digits roll into place like an odometer when it scrolls into view.
 *  Server HTML already shows the final value (no JavaScript needed to read it); screen readers get it once via aria-label.
 *  Off under reduced motion. */
export function Odometer({ value, decimals = 0, suffix = "" }: { value: number; decimals?: number; suffix?: string }) {
  const text = `${value.toFixed(decimals)}${suffix}`;
  const ref = useRef<HTMLSpanElement | null>(null);
  const [phase, setPhase] = useState<"final" | "zero" | "rolling">("final");

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setPhase("zero"); // on screen at load or later: roll once when it is in view
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      requestAnimationFrame(() => requestAnimationFrame(() => setPhase("rolling")));
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  let d = 0;
  return (
    <span ref={ref} className={`odo odo--${phase}`} aria-label={text} role="img">
      {[...text].map((ch, i) => {
        if (!/\d/.test(ch)) return <span key={i} className="odo__sym" aria-hidden="true">{ch}</span>;
        const n = Number(ch);
        const k = d++;
        return (
          <span key={i} className="odo__digit" aria-hidden="true">
            <span className="odo__strip" style={{ ["--n" as string]: phase === "zero" ? 0 : n, ["--k" as string]: k }}>
              {"0123456789".split("").map((x) => <span key={x}>{x}</span>)}
            </span>
          </span>
        );
      })}
    </span>
  );
}
