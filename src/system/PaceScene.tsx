"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_PROFILE, shouldIntervene } from "../pace/policy";
import { FROZEN } from "../pace/frozen";

/** The "stall" session from src/sandbox/transcripts.ts, as first tries: 1 = right, 0 = wrong.
 *  Every risk value and every hold/hint below comes from the real, parity-tested policy port; nothing is drawn by hand. */
const STALL = [0, 1, 0, 0, 1, 0, 0, 0];
const STEP_MS = 900;
/** Must match the media query that pins .home-scene--pin in src/system/dark.css. */
const PIN_QUERY = "(min-width: 64rem) and (min-height: 40rem) and (prefers-reduced-motion: no-preference)";
const REST_MS = 2600;

const W = 560;
const H = 200;
const PAD = 28;
const x = (i: number) => PAD + (i * (W - 2 * PAD)) / (STALL.length - 1);
const y = (r: number) => H - PAD - r * (H - 2 * PAD);

/** Home-page scene: one session replays, step by step, while the risk line climbs toward the bar (tau).
 *  A wrong step under the bar is held; once risk crosses it, the gold crossbar lights: the tutor steps in.
 *  Starts when scrolled into view; static (fully drawn) under reduced motion. */
export function PaceScene({ label }: { label: string }) {
  const rows = useMemo(() => {
    const obs: number[] = [];
    return STALL.map((v) => {
      obs.push(v);
      return { right: v === 1, ...shouldIntervene(obs, DEFAULT_PROFILE) };
    });
  }, []);
  const tau = rows[0].tau;
  const [shown, setShown] = useState(STALL.length);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Scroll-pinned mode (home page, wide and tall screens): the section holds on screen and the reader's own scroll
    // plays the session, one try per stretch of scroll, forwards and backwards. Nothing runs on a timer.
    const pin = el.closest<HTMLElement>(".home-scene--pin");
    if (pin && window.matchMedia(PIN_QUERY).matches) {
      let raf = 0;
      const update = () => {
        raf = 0;
        const r = pin.getBoundingClientRect();
        const span = Math.max(1, r.height - window.innerHeight);
        const p = Math.min(1, Math.max(0, -r.top / span));
        setShown(Math.max(1, Math.min(STALL.length, 1 + Math.floor(p * STALL.length))));
      };
      const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
      update();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
    }

    let timer = 0;
    let visible = false;
    let step = 0;
    let plays = 0;
    const loop = () => {
      if (!visible) return;
      if (step >= STALL.length) {
        plays += 1;
        if (plays >= 2) return; // two plays, then it holds the finished scene: no endless motion
      }
      step = step >= STALL.length ? 1 : step + 1; // restart on step 1, so the scene is never shown empty
      setShown(step);
      timer = window.setTimeout(loop, step >= STALL.length ? REST_MS : STEP_MS);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      window.clearTimeout(timer);
      if (visible && plays < 2) { step = 0; setShown(0); timer = window.setTimeout(loop, 400); }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); window.clearTimeout(timer); };
  }, []);

  const pts = rows.slice(0, shown).map((r, i) => `${x(i)},${y(r.risk ?? 0)}`).join(" ");
  const wx0 = x(FROZEN.k_min - 1) - 14;
  const wx1 = x(Math.min(FROZEN.k_max, STALL.length) - 1) + 14;

  return (
    <div className="pscene sys-glass" ref={ref} role="img" aria-label={label}>
      <svg className="pscene__chart" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <rect className="pscene__window" x={wx0} y={PAD - 12} width={wx1 - wx0} height={H - 2 * PAD + 24} rx="12" />
        <line className="pscene__tau" x1={PAD} x2={W - PAD} y1={y(tau)} y2={y(tau)} />
        <text className="pscene__taulabel" x={W - PAD} y={y(tau) - 8} textAnchor="end">τ {tau.toFixed(2)}</text>
        <polyline className="pscene__line" points={pts} />
        {rows.slice(0, shown).map((r, i) => (
          <circle key={i} className={`pscene__dot${r.speak ? " is-hint" : ""}`} cx={x(i)} cy={y(r.risk ?? 0)} r={r.speak ? 7 : 5} />
        ))}
      </svg>
      <ol className="pscene__steps" aria-hidden="true">
        {rows.map((r, i) => (
          <li key={i} className={`pscene__step${i < shown ? " is-on" : ""}${r.right ? " is-right" : " is-wrong"}${r.speak ? " is-hint" : ""}`}>
            <span className="pscene__mark">{r.right ? "✓" : "✗"}</span>
            <span className="pscene__risk sys-num">{(r.risk ?? 0).toFixed(2)}</span>
            <span className="pscene__bar" />
          </li>
        ))}
      </ol>
    </div>
  );
}
