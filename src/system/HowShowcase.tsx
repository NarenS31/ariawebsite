"use client";

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { HeroTilt } from "./HeroTilt";

export type HowStep = { title: string; body: ReactNode; img: { src: string; width: number; height: number; alt: string } };

const STEP_MS = 5000;
const STACKED = "(max-width: 48rem)";

/** "How it works" as a Linear-style feature showcase: the steps are a vertical tab list on the left, and a framed
 *  screenshot on the right fades and slides to the selected step (critically damped, no overshoot).
 *  - Auto-advances every 5 s while on screen, with a thin progress line on the active step. Choosing a step
 *    (click, hover, focus, arrow keys) stops it for good; the pause button (WCAG 2.2.2) stops or restarts it.
 *  - Server HTML and no JS: a plain ordered list with every step's text, the first screenshot shown.
 *    The tab roles are added only once the page is live on a wide screen.
 *  - Phones (48rem and below): no tabs, each step is a card with its own screenshot above it.
 *  - Reduced motion: no auto-advance, no transitions, no tilt. */
export function HowShowcase({ steps, labelledBy }: { steps: HowStep[]; labelledBy?: string }) {
  const id = useId();
  const [active, setActive] = useState(0);
  const [live, setLive] = useState(false); // hydrated, on a wide screen
  const [motion, setMotion] = useState(false);
  const [auto, setAuto] = useState(true);
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLDivElement | null>(null);
  const tabs = useRef<(HTMLDivElement | null)[]>([]);
  const hover = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia(STACKED);
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { setLive(!mq.matches); setMotion(!rm.matches); };
    sync();
    mq.addEventListener("change", sync);
    rm.addEventListener("change", sync);
    return () => { mq.removeEventListener("change", sync); rm.removeEventListener("change", sync); };
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el || !live) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [live]);

  useEffect(() => () => window.clearTimeout(hover.current), []);

  const running = live && motion && auto;
  const n = steps.length;

  /** A person chose a step: show it and stop auto-advancing. */
  const choose = useCallback((i: number) => {
    setAuto(false);
    setActive(i);
  }, []);

  const onKey = (e: KeyboardEvent<HTMLDivElement>, i: number) => {
    const next = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const j = (next + n) % n;
    choose(j);
    tabs.current[j]?.focus();
  };

  return (
    <div
      ref={root}
      className={`howsc${live ? " is-live" : ""}${motion ? " is-motion" : ""}${running && visible ? " is-playing" : ""}`}
    >
      <ol
        className="howsc__list"
        role={live ? "tablist" : undefined}
        aria-orientation={live ? "vertical" : undefined}
        aria-labelledby={live ? labelledBy : undefined}
      >
        {steps.map((s, i) => {
          const on = i === active;
          return (
            <li
              key={s.img.src}
              className={`howsc__step${on ? " is-active" : ""}`}
              style={{ order: i * 2 + 1 }}
              {...(live
                ? {
                    role: "presentation",
                    onClick: () => choose(i),
                    onPointerEnter: (e: PointerEvent) => {
                      if (e.pointerType !== "mouse" || on) return; // over the active step, CSS only holds the progress line
                      window.clearTimeout(hover.current);
                      hover.current = window.setTimeout(() => choose(i), 140); // a short intent delay: passing over does nothing
                    },
                    onPointerLeave: () => window.clearTimeout(hover.current),
                  }
                : {})}
            >
              {/* Only the title row is the tab, so screen readers say the short title; the paragraph is its description. */}
              <div
                className="howsc__head"
                ref={(el) => { tabs.current[i] = el; }}
                {...(live
                  ? {
                      role: "tab",
                      id: `${id}-tab-${i}`,
                      tabIndex: on ? 0 : -1,
                      "aria-selected": on,
                      "aria-controls": `${id}-panel-${i}`,
                      "aria-describedby": `${id}-d-${i}`,
                      onFocus: () => choose(i),
                      onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => onKey(e, i),
                    }
                  : {})}
              >
                <span className="howsc__n" aria-hidden="true">{i + 1}</span>
                <h3 id={`${id}-h-${i}`}>{s.title}</h3>
              </div>
              <div className="howsc__more">
                <p id={`${id}-d-${i}`}>{s.body}</p>
              </div>
              {on && running ? (
                <span className="howsc__bar" aria-hidden="true">
                  <i onAnimationEnd={() => setActive((a) => (a + 1) % n)} key={active} />
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
      <HeroTilt className="howsc__stage" strength={0.45} off={!live || !motion}>
        <div className="howsc__frame">
          {steps.map((s, i) => {
            const on = i === active;
            return (
              <figure
                key={s.img.src}
                className={`howsc__shot${on ? " is-active" : ""}`}
                style={{ order: i * 2, "--d": i < active ? -1 : 1 } as CSSProperties}
                {...(live
                  ? {
                      role: "tabpanel",
                      id: `${id}-panel-${i}`,
                      "aria-labelledby": `${id}-h-${i}`,
                      tabIndex: on ? 0 : -1,
                      "aria-hidden": on ? undefined : true,
                      inert: !on,
                    }
                  : {})}
              >
                <img src={s.img.src} width={s.img.width} height={s.img.height} loading="lazy" alt={s.img.alt} />
              </figure>
            );
          })}
          {live && motion ? (
            <button
              type="button"
              className={`howsc__play${auto ? "" : " is-paused"}`}
              onClick={() => setAuto((v) => !v)}
              aria-label={auto ? "Pause the steps slideshow" : "Play the steps slideshow"}
            >
              {auto ? (
                <svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1.5" width="2.6" height="9" rx="0.6" /><rect x="7.4" y="1.5" width="2.6" height="9" rx="0.6" /></svg>
              ) : (
                <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.6v8.8a.6.6 0 0 0 .9.5l7-4.4a.6.6 0 0 0 0-1L3.9 1.1a.6.6 0 0 0-.9.5Z" /></svg>
              )}
            </button>
          ) : null}
        </div>
      </HeroTilt>
    </div>
  );
}
