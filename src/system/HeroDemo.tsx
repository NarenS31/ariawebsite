"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { STATUS_LABEL } from "../practice/replay";

/** A short, looping product demo of /practice, like Linear's hero videos: the student types a wrong step on a bank
 *  problem, it is marked, the tutor answers with a stage-2 rule cue (the real scripted fallback from
 *  src/practice/core.ts), then the student writes a valid step. Labels are the real ones from src/practice/replay.ts.
 *  Math is drawn with plain HTML (no KaTeX) to keep the home page light.
 *  Server HTML and reduced motion show the finished frame; it plays only while on screen, and has a pause button. */

const CUE = "What name would you give the technique this problem is built for?";
const STEP1 = "x^2 + 9";
const STEP2 = "x^2 + 6x + 9";
// Timeline in ms from the start of a loop.
const T = { type1: 700, sub1: 2300, cue: 3100, type2: 5600, sub2: 7600, end: 11000 };

/** "x^2 + 6x + 9" as typeset-looking HTML: italic letters, superscript exponents. */
function MathText({ src }: { src: string }) {
  const out: ReactNode[] = [];
  const re = /([a-z])\^(\d+)|\^(\d+)|([a-z])|(\d+)|(\s*[+\-=]\s*)|(\(|\))/g;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(src))) {
    if (m[1]) out.push(<span key={k++}><i>{m[1]}</i><sup>{m[2]}</sup></span>);
    else if (m[3]) out.push(<sup key={k++}>{m[3]}</sup>); // exponent after a bracket, as in (x + 3)^2
    else if (m[4]) out.push(<i key={k++}>{m[4]}</i>);
    else if (m[5]) out.push(<span key={k++}>{m[5]}</span>);
    else if (m[6]) out.push(<span key={k++} className="hdemo__op">{m[6].trim()}</span>);
    else if (m[7]) out.push(<span key={k++}>{m[7]}</span>);
  }
  return <span className="hdemo__math">{out}</span>;
}

export function HeroDemo() {
  const [t, setT] = useState(T.end); // finished frame first: server HTML, no JS, reduced motion
  const [playing, setPlaying] = useState(true);
  const [motion, setMotion] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setMotion(true);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!motion || !playing || !el) return;
    let raf = 0, visible = false, last = performance.now(), cur = t >= T.end ? -1200 : t; // hold the finished frame briefly, then play
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      if (visible && !document.hidden) {
        cur += dt;
        if (cur > T.end + 1600) cur = 0; // short rest on the finished frame, then loop
        setT(Math.max(0, Math.min(cur, T.end)));
      }
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.3 });
    io.observe(el);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motion, playing]);

  const typed = (text: string, from: number, to: number) => text.slice(0, Math.max(0, Math.min(text.length, Math.floor(((t - from) / (to - from)) * text.length))));
  const input = t < T.sub1 ? typed(STEP1, T.type1, T.sub1 - 400) : t < T.type2 ? "" : t < T.sub2 ? typed(STEP2, T.type2, T.sub2 - 400) : "";
  const show1 = t >= T.sub1, showCue = t >= T.cue, show2 = t >= T.sub2;
  const typing = (t >= T.type1 && t < T.sub1) || (t >= T.type2 && t < T.sub2);

  return (
    <div className="hdemo" ref={ref} onPointerUp={(e) => { if (motion && e.pointerType !== "mouse" && !(e.target as Element).closest("button")) setPlaying((v) => !v); }}>
      <div className="hdemo__chrome" aria-hidden="true">
        <span /><span /><span />
        <em>aria-learning.org/practice</em>
      </div>
      {motion ? (
        <button type="button" className="hdemo__play" onClick={() => setPlaying((v) => !v)} aria-pressed={!playing} aria-label={playing ? "Pause the demo" : "Play the demo"}>
          {playing ? (
            <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" rx="1" /><rect x="9.5" y="2" width="3.5" height="12" rx="1" /></svg>
          ) : (
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11a.8.8 0 0 0 1.2.7l9-5.5a.8.8 0 0 0 0-1.4l-9-5.5A.8.8 0 0 0 4 2.5Z" /></svg>
          )}
        </button>
      ) : null}
      <div
        className="hdemo__body"
        role="img"
        aria-label="Demo of the ARIA practice workspace on the problem Expand (x + 3)². The student's step 1, x² + 9, is marked Check Sign or Algebra, and the tutor replies with a Stage 2 rule cue, a question instead of the answer: What name would you give the technique this problem is built for? The student's next step, x² + 6x + 9, is marked Equivalent / Valid Progress."
      >
        <div className="hdemo__side" aria-hidden="true">
          <div className="hdemo__problem">Expand <MathText src="(x + 3)^2" /></div>
          <div className={`hdemo__input${typing ? " is-typing" : ""}`}>
            <span className="hdemo__inputlabel">Your step</span>
            <span className="hdemo__inputtext">{input}<i className="hdemo__caret" /></span>
          </div>
        </div>
        <div className="hdemo__main" aria-hidden="true">
          <p className="hdemo__h">Step-by-step derivation</p>
          <div className={`hdemo__step hdemo__step--check${show1 ? " is-in" : ""}`}>
            <div className="hdemo__stephead"><b>Step 1</b><span className="hdemo__badge hdemo__badge--check">{STATUS_LABEL.check}</span></div>
            <MathText src={STEP1} />
            <div className={`hdemo__cue${showCue ? " is-in" : ""}`}>
              <span className="hdemo__stage">Stage 2 · Rule cue</span>
              <span className="hdemo__q">{CUE}</span>
              <span className="hdemo__scripted">scripted</span>
            </div>
          </div>
          <div className={`hdemo__step hdemo__step--valid${show2 ? " is-in" : ""}`}>
            <div className="hdemo__stephead"><b>Step 2</b><span className="hdemo__badge hdemo__badge--valid">{STATUS_LABEL.valid}</span></div>
            <MathText src={STEP2} />
          </div>
        </div>
      </div>
      <div className="hdemo__progress" aria-hidden="true"><i style={{ transform: `scaleX(${t / T.end})` }} /></div>
    </div>
  );
}
