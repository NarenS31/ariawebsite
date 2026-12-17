"use client";

import { useEffect, useRef, useState } from "react";

const KEY = "aria-preloaded";
const COUNT_MS = 550; // short: a brand beat, not a wait

// Runs before paint, from the server HTML: skip the preloader if it already ran this visit or motion is reduced,
// otherwise pause the hero's blur-in until the preloader hands over. Wrapped in try so private modes cannot break the page.
const BOOT = `try{var d=document.documentElement;if(sessionStorage.getItem("${KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches){d.classList.add("pre-done")}else{d.classList.add("pre-run")}}catch(e){document.documentElement.classList.add("pre-done")}`;

/** Home-page preloader: counts to 100 while the ARIA crossbar (the hint) draws in, then clears from the centre.
 *  Once per visit, skippable with any click or key, absent under reduced motion and without JavaScript.
 *  Decorative only (aria-hidden); the page underneath is fully rendered and reachable the whole time. */
export function Preloader() {
  const [n, setN] = useState(0);
  const [out, setOut] = useState(false);
  const [gone, setGone] = useState(false);
  const done = useRef(false);

  useEffect(() => {
    const root = document.documentElement;
    if (root.classList.contains("pre-done")) { setGone(true); return; }
    let raf = 0;
    const t0 = performance.now();
    const finish = () => {
      if (done.current) return;
      done.current = true;
      cancelAnimationFrame(raf);
      setN(100);
      setOut(true);
      try { sessionStorage.setItem(KEY, "1"); } catch {}
      root.classList.remove("pre-run");
      root.classList.add("pre-done");
      window.setTimeout(() => setGone(true), 420);
    };
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / COUNT_MS);
      setN(Math.round(100 * (1 - Math.pow(1 - p, 3)))); // ease-out: fast start, settles into 100
      if (p < 1) raf = requestAnimationFrame(tick);
      else window.setTimeout(finish, 60);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener("pointerdown", finish, { once: true });
    window.addEventListener("keydown", finish, { once: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointerdown", finish);
      window.removeEventListener("keydown", finish);
    };
  }, []);

  if (gone) return null;
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      <noscript><style>{".sys-pre{display:none}"}</style></noscript>
      <div className={`sys-pre${out ? " sys-pre--out" : ""}`} aria-hidden="true" style={{ ["--p" as string]: n / 100 }}>
        <svg className="sys-pre__mark" viewBox="0 0 64 64" fill="none">
          <path className="sys-pre__bar" d="M19 38h26" stroke="#EFB928" strokeWidth="8" pathLength={1} />
          <path className="sys-pre__a" d="M9 54 32 9l23 45" stroke="#F3F1EA" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
        </svg>
        <span className="sys-pre__n sys-num">{String(n).padStart(3, "0")}</span>
      </div>
    </>
  );
}
