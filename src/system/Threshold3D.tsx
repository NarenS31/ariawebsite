"use client";

import { lazy, Suspense, useEffect, useId, useRef, useState } from "react";
import { settings } from "../v2/paceData";
import { BASE_GLYPH, BASE_KEYS, BASE_LABEL, ROWS } from "./thresholdData";
import type { ThresholdScene } from "./threshold3dScene";

// 2D stand-in when WebGL is unavailable: Figure 1's chart with the chosen threshold marked. Loaded only in that case.
const Flat = lazy(() => import("../v2/Figures").then((m) => ({ default: m.TradeoffFigure })));

/* The sweep has one row per 0.01 of the threshold and the slider steps by 0.01, so every slider position is an exact row
 * of bktSweep: the numbers shown are never interpolated (the moving point only eases between rows on screen). */
const SNAPS = [...settings].sort((a, b) => a.threshold - b.threshold); // Supportive, Balanced, Quiet: left to right on the slider
const fmtHints = (v: number) => v.toFixed(2);
const fmtMissed = (v: number) => (v === 0 ? "0%" : v >= 99.95 ? "100%" : `${v.toFixed(1)}%`);
const rowAt = (tau: number) => ROWS[Math.max(0, Math.min(100, Math.round(tau * 100)))];

/** "Choose your own threshold": the test-set threshold sweep as a path through three dimensions, with a slider that
 *  moves a gold point along it. The back wall is Figure 1 (hints against missed help) with the baselines on it; depth is
 *  the threshold, so the three settings sit apart instead of on top of each other. three.js loads only when the figure
 *  nears the screen; without WebGL Figure 1's chart shows with the same slider. Drag or use the arrow keys to turn it. */
export function Threshold3D({ label }: { label: string }) {
  const uid = useId();
  const host = useRef<HTMLDivElement | null>(null);
  const api = useRef<{ setTau(t: number): void } | null>(null);
  const [mode, setMode] = useState<"pending" | "3d" | "2d">("pending");
  const [wide, setWide] = useState(false);
  const [tau, setTau] = useState<number>(settings[0].threshold / 100);
  const tauRef = useRef(tau);
  const row = rowAt(tau);
  const named = SNAPS.find((s) => Math.round(tau * 100) === s.threshold);

  const choose = (t: number) => {
    tauRef.current = t;
    setTau(t);
    api.current?.setTau(t);
  };

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let scene: ThresholdScene | null = null;
    let idle = 0;

    const start = () => {
      if (disposed) return;
      // Checked only now, not at page load: making a WebGL context is slow on a phone.
      const probe = document.createElement("canvas");
      const gl = probe.getContext("webgl2") || probe.getContext("webgl");
      if (!gl) { setMode("2d"); return; }
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      import("./threshold3dScene").then((m) => {
        if (disposed) return;
        scene = m.mountThreshold3D(el, { tau: tauRef.current, calm, onWide: setWide });
        api.current = scene;
        setMode(scene ? "3d" : "2d");
      }).catch(() => setMode("2d"));
    };

    // The scene and three.js load only when the figure nears the screen, and not before the page has finished loading.
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const go = () => {
        if (disposed) return;
        const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
        if (ric) idle = ric(start, { timeout: 600 });
        else idle = window.setTimeout(start, 60);
      };
      // Where the figure sits near the first screen (desktop /research), loading three.js right after the page loads
      // blocked clicks for about half a second on a slow laptop. So it starts no sooner than 2 s after the page opened.
      const wait = Math.max(0, 2000 - performance.now());
      const later = () => { if (wait > 0) idle = window.setTimeout(go, wait); else go(); };
      if (document.readyState === "complete") later();
      else window.addEventListener("load", later, { once: true });
    }, { rootMargin: "300px 0px" });
    io.observe(el);
    return () => {
      disposed = true;
      io.disconnect();
      (window as Window & { cancelIdleCallback?: (n: number) => void }).cancelIdleCallback?.(idle);
      clearTimeout(idle);
      api.current = null;
      scene?.dispose();
    };
  }, []);

  const pct = (t: number) => `${t * 100}%`;
  const valueText = `τ ${tau.toFixed(2)}${named ? `, ${named.name}` : ""}: ${fmtHints(row[1])} hints given per student, ${fmtMissed(row[2])} missed help`;

  return (
    <div className={`thr3d thr3d--${mode}${wide ? " is-wide" : ""}`}>
      {mode === "2d" ? (
        <div className="thr3d__flat" tabIndex={0} role="region" aria-label={label}>
          <Suspense fallback={null}>
            <Flat id="fig1b" mark={{ hints: row[1], missed: row[2] }} />
          </Suspense>
        </div>
      ) : (
        <div
          ref={host}
          className="thr3d__stage"
          role="img"
          aria-label={label}
          tabIndex={0}
          aria-roledescription="3D chart. Drag or use the arrow keys to turn it."
        />
      )}

      <div className="thr3d__panel">
        <dl className="thr3d__read">
          <div><dt id={`${uid}-lab`}>Threshold <i>τ</i></dt><dd>{tau.toFixed(2)}{named ? <em>{named.name}</em> : null}</dd></div>
          <div><dt>Hints given per student</dt><dd>{fmtHints(row[1])}</dd></div>
          <div><dt>Missed help</dt><dd>{fmtMissed(row[2])}</dd></div>
        </dl>
        <div className="thr3d__control">
          <div className="thr3d__track">
            <input
              type="range"
              aria-labelledby={`${uid}-lab`}
              min={0}
              max={1}
              step={0.01}
              value={tau}
              style={{ "--thr-fill": pct(tau) } as React.CSSProperties}
              aria-valuetext={valueText}
              onChange={(e) => choose(Number(e.currentTarget.value))}
            />
            <span className="thr3d__marks" aria-hidden="true">
              {SNAPS.map((s) => <i key={s.id} className={`is-${s.id}`} style={{ "--at": s.threshold / 100 } as React.CSSProperties} />)}
            </span>
          </div>
          <div className="thr3d__snaps">
            {SNAPS.map((s) => (
              <button key={s.id} type="button" className={`thr3d__snap is-${s.id}`} aria-pressed={named?.id === s.id} onClick={() => choose(s.threshold / 100)}>
                {s.name} <span>{(s.threshold / 100).toFixed(2)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <ul className="thr3d__key" aria-hidden="true">
        {BASE_KEYS.map((k) => <li key={k}><i className={`g-${BASE_GLYPH[k]}`} />{BASE_LABEL[k]}</li>)}
      </ul>
    </div>
  );
}
