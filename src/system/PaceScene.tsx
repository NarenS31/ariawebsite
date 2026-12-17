"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_PROFILE, shouldIntervene } from "../pace/policy";
import { FROZEN } from "../pace/frozen";

/** The "stall" session from src/sandbox/transcripts.ts, as first tries: 1 = right, 0 = wrong.
 *  Every risk value and every hold/hint below comes from the real, parity-tested policy port; nothing is drawn by hand. */
const STALL = [0, 1, 0, 0, 1, 0, 0, 0];
const STEP_MS = 900;
const REST_MS = 2600;

const W = 560;
const H = 200;
const PAD = 28;
const x = (i: number) => PAD + (i * (W - 2 * PAD)) / (STALL.length - 1);
const y = (r: number) => H - PAD - r * (H - 2 * PAD);

/** Home-page scene: one session replays, step by step, while the risk line climbs toward the bar (tau).
 *  A wrong step under the bar is held; once risk crosses it, the gold crossbar lights: the tutor steps in.
 *  Loops like a short video while on screen, with a pause button; static (fully drawn) under reduced motion. */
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
  const [playing, setPlaying] = useState(true);
  const [motion, setMotion] = useState(false); // false until we know motion is allowed (server render, reduced motion)
  const ref = useRef<HTMLDivElement | null>(null);

  // Plays like a short looping video while on screen: the eight tries, a pause on the finished scene, then again.
  // Pauses off screen and when the tab is hidden; the button pauses it for good (WCAG 2.2.2). Static under reduced motion.
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setMotion(true);
    if (!playing) return;
    let timer = 0;
    let visible = false;
    let step = shown >= STALL.length ? 0 : shown;
    const loop = () => {
      if (!visible || document.hidden) return;
      step = step >= STALL.length ? 1 : step + 1; // restart on step 1, so the scene is never shown empty
      setShown(step);
      timer = window.setTimeout(loop, step >= STALL.length ? REST_MS : STEP_MS);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      window.clearTimeout(timer);
      if (visible) timer = window.setTimeout(loop, 400);
    }, { threshold: 0.35 });
    io.observe(el);
    const onVis = () => { window.clearTimeout(timer); if (!document.hidden && visible) timer = window.setTimeout(loop, 400); };
    document.addEventListener("visibilitychange", onVis);
    return () => { io.disconnect(); window.clearTimeout(timer); document.removeEventListener("visibilitychange", onVis); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  const pts = rows.slice(0, shown).map((r, i) => `${x(i)},${y(r.risk ?? 0)}`).join(" ");
  const wx0 = x(FROZEN.k_min - 1) - 14;
  const wx1 = x(Math.min(FROZEN.k_max, STALL.length) - 1) + 14;

  return (
    <div className="pscene sys-glass" ref={ref} onPointerUp={(e) => { if (motion && e.pointerType !== "mouse" && !(e.target as Element).closest("button")) setPlaying((v) => !v); }}>
      {motion ? (
        <button type="button" className="pscene__play" onClick={() => setPlaying((v) => !v)} aria-pressed={!playing} aria-label={playing ? "Pause the replay" : "Play the replay"}>
          {playing ? (
            <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" rx="1" /><rect x="9.5" y="2" width="3.5" height="12" rx="1" /></svg>
          ) : (
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11a.8.8 0 0 0 1.2.7l9-5.5a.8.8 0 0 0 0-1.4l-9-5.5A.8.8 0 0 0 4 2.5Z" /></svg>
          )}
        </button>
      ) : null}
      <div className="pscene__progress" aria-hidden="true"><i style={{ transform: `scaleX(${shown / STALL.length})` }} /></div>
      <div role="img" aria-label={label}>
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
    </div>
  );
}
