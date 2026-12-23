"use client";

import { useEffect, useMemo, useState } from "react";
import "./sandbox.css";
import { checkAnswer } from "../study/check";
import { immediateBaseline, shouldIntervene, PROFILES, DEFAULT_PROFILE, type Profile } from "../pace/policy";
import { FROZEN } from "../pace/frozen";
import { TRADEOFF } from "../pace/tradeoff";
import type { Problem, Verdict } from "../study/check";
import { answerFor, TRANSCRIPTS } from "./transcripts";
import AuditFigure from "./AuditFigure";
import Path3D from "./Path3D";

const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
const secs = (ms: number) => `${(ms / 1000).toFixed(1)} s`;

export default function Sandbox() {
  const [ti, setTi] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const tr = TRANSCRIPTS[ti];

  // Verdicts come from the real checker; decisions from the real (parity-tested) policy port.
  const rows = useMemo(() => {
    const obs: number[] = [];
    return tr.steps.map((s) => {
      const { problem, answer } = answerFor(s);
      const verdict = checkAnswer(problem, answer);
      obs.push(verdict === "wrong" ? 0 : 1);
      const gate = shouldIntervene(obs, profile);
      const base = immediateBaseline(obs, profile);
      return { s, problem, answer, verdict, gate, base };
    });
  }, [tr, profile]);

  useEffect(() => {
    if (!playing) return;
    if (step >= rows.length) { setPlaying(false); return; }
    const id = window.setTimeout(() => setStep((n) => n + 1), 1500 / speed);
    return () => window.clearTimeout(id);
  }, [playing, step, speed, rows.length]);

  // The 3D path reads the same rows and the same step as the two panes.
  const path = useMemo(() => rows.map((r) => ({ right: r.verdict !== "wrong", risk: r.gate.risk ?? 0, speak: r.gate.speak, base: r.base.speak })), [rows]);

  const shown = rows.slice(0, step);
  const baseHints = shown.filter((r) => r.base.speak).length;
  const gateHints = shown.filter((r) => r.gate.speak).length;
  const last = shown[shown.length - 1];

  function pick(i: number) { setTi(i); setStep(0); setPlaying(false); }
  // Session tabs: one tab stop, arrows/Home/End move between them and select (APG tabs, automatic activation).
  function onTabKey(e: React.KeyboardEvent<HTMLButtonElement>, i: number) {
    const n = TRANSCRIPTS.length;
    const j = ({ ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 } as Record<string, number>)[e.key];
    if (j === undefined) return;
    e.preventDefault();
    const k = (j + n) % n;
    pick(k);
    document.getElementById(`sbx-tab-${k}`)?.focus();
  }

  // One short polite announcement per step for screen readers, in place of the two panes' logs announcing in full.
  const said = last ? `Problem ${step} of ${rows.length}: ${last.verdict === "wrong" ? "wrong" : "right"}. Baseline: ${last.base.speak ? "spoke" : "quiet"}. ARIA-Pace gate: ${last.gate.speak ? "spoke" : last.verdict === "wrong" ? "waited" : "quiet"}.` : "";

  return (
    <section className="sbx" id="sandbox" aria-labelledby="sbx-h">
      <div className="sbx__wrap">
        <p className="sbx__eyebrow">Try it, no sign-in</p>
        <h1 id="sbx-h">When should a math tutor speak? Replay three sessions and see two policies decide.</h1>
        <p className="sbx__lede">
          Same student, same answers. The left tutor speaks after every wrong first try. The right one is the ARIA-Pace gate: it tracks risk and waits while the student is still likely to recover.
        </p>

        <div className="sbx__tabs" role="tablist" aria-label="Sessions">
          {TRANSCRIPTS.map((t, i) => (
            <button key={t.id} id={`sbx-tab-${i}`} role="tab" aria-selected={i === ti} aria-controls="sbx-session" tabIndex={i === ti ? 0 : -1}
              className={i === ti ? "on" : ""} onClick={() => pick(i)} onKeyDown={(e) => onTabKey(e, i)}>{t.title}</button>
          ))}
        </div>
        <p className="sbx__blurb" id="sbx-session" role="tabpanel" aria-labelledby={`sbx-tab-${ti}`}>{tr.blurb}</p>

        <div className="sbx__controls">
          <button onClick={() => { if (step >= rows.length) setStep(0); setPlaying((p) => !p); }}>{playing ? "Pause" : step >= rows.length ? "Replay" : "Play"}</button>
          {/* aria-disabled, not disabled: a focused button that became disabled would drop keyboard focus to the page. */}
          <button onClick={() => { if (step === 0) return; setPlaying(false); setStep((n) => Math.max(0, n - 1)); }} aria-disabled={step === 0}>Back</button>
          <button onClick={() => { if (step >= rows.length) return; setPlaying(false); setStep((n) => Math.min(rows.length, n + 1)); }} aria-disabled={step >= rows.length}>Step</button>
          <button onClick={() => { setPlaying(false); setStep(0); }}>Reset</button>
          <label>Speed <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))}><option value={0.5}>0.5x</option><option value={1}>1x</option><option value={2}>2x</option><option value={4}>4x</option></select></label>
          <label className="sbx__scrub">Problem {step} of {rows.length}
            <input type="range" min={0} max={rows.length} value={step} onChange={(e) => { setPlaying(false); setStep(Number(e.target.value)); }} aria-label="Scrub through the session" aria-valuetext={`Problem ${step} of ${rows.length}`} />
          </label>
        </div>

        <p className="sr-only" role="status">{said}</p>

        <Path3D rows={path} step={step} tau={FROZEN.taus[profile]} profile={profile} />

        <div className="sbx__panes">
          <Pane title="Simulated immediate-intervention baseline" tag="Left" note="A scripted rule, not a live language model: it speaks after every verified wrong first try." count={baseHints}>
            {shown.length === 0 ? <p className="sbx__empty">Press Play or Step.</p> : shown.map((r, i) => (
              <Entry key={i} i={i} r={r} said={r.base.speak} why={r.base.speak ? "Spoke: wrong step, so it steps in." : "Quiet: right answer."} />
            ))}
          </Pane>
          <Pane title={`ARIA-Pace gate (${profile})`} tag="Right" note="The frozen BKT risk gate from the aria-pace package." count={gateHints} accent>
            <Meter risk={last?.gate.risk ?? null} tau={last?.gate.tau ?? FROZEN.taus[profile]} framing={last?.gate.framing ?? null} />
            {shown.length === 0 ? <p className="sbx__empty">Press Play or Step.</p> : shown.map((r, i) => (
              <Entry key={i} i={i} r={r} said={r.gate.speak} why={whyGate(r.gate)} />
            ))}
          </Pane>
        </div>

        <details className="sbx__inspect">
          <summary>Inspector: profile and trade-off</summary>
          <fieldset>
            <legend>Threshold profile</legend>
            {PROFILES.map((p) => (
              <label key={p}><input type="radio" name="profile" checked={profile === p} onChange={() => setProfile(p)} /> {p}</label>
            ))}
          </fieldset>
          <table className="sbx__table">
            <thead><tr><th>profile</th><th>fewer interruptions than speak-on-every-wrong-step</th><th>wheel-spinning sequences never helped</th></tr></thead>
            <tbody>
              {PROFILES.map((p) => (
                <tr key={p} className={p === profile ? "cur" : ""}><td>{p}</td><td>{pct(TRADEOFF[p].reduction)}</td><td>{pct(TRADEOFF[p].missedHelp)}</td></tr>
              ))}
            </tbody>
          </table>
          <p className="sbx__fine">
            <b>Why Quiet is the default.</b> This site and the aria-pace package use one shared set of model settings, not one per skill. With that, only Quiet behaves very differently from a tutor that
            speaks after every wrong step; Balanced barely does, and Supportive doesn&rsquo;t. A lower threshold speaks earlier and misses less help, but interrupts more. (Replay on held-out validation
            students, ASSISTments 2009–10 logs.)
          </p>
        </details>

        <AuditFigure />

        <p className="sbx__fine">
          The sessions are scripted illustrations, not recorded students. The pause times are shown but not used by the policy. ARIA-Pace is evaluated by replaying historical logs. It makes no claim about
          learning or classroom effectiveness.
        </p>
      </div>
    </section>
  );
}


function whyGate(d: ReturnType<typeof shouldIntervene>): string {
  if (!d.verifiedWrong) return "Quiet: right answer.";
  const r = d.risk === null ? "" : d.risk.toFixed(2);
  switch (d.reason) {
    case "wrong_before_window": return `Spoke: first two problems keep the old rule (risk ${r}).`;
    case "wrong_after_window": return `Spoke: past problem 9 the old rule holds again (risk ${r}).`;
    case "wrong_risk_ge_tau": return `Spoke: risk ${r} is at or above the bar ${d.tau.toFixed(2)}.`;
    default: return `Waited: risk ${r} is below the bar ${d.tau.toFixed(2)}, so productive struggle.`;
  }
}

function Pane({ title, tag, note, count, accent, children }: { title: string; tag: string; note: string; count: number; accent?: boolean; children: React.ReactNode }) {
  return (
    <div className={`sbx__pane${accent ? " sbx__pane--accent" : ""}`}>
      <header><span className="sbx__tag">{tag}</span><h2>{title}</h2><span className="sbx__count" aria-label={`${count} hints so far`}>{count} hints</span></header>
      <p className="sbx__note">{note}</p>
      <div className="sbx__log">{children}</div>
    </div>
  );
}

function Meter({ risk, tau, framing }: { risk: number | null; tau: number; framing: string | null }) {
  return (
    <div className="sbx__meter">
      <div className="sbx__meterlabel"><span>risk {risk === null ? "-" : risk.toFixed(2)}</span><span>bar (tau) {tau.toFixed(2)}</span></div>
      <div className="sbx__bar" role="img" aria-label={`risk ${risk === null ? "not yet known" : risk.toFixed(2)} against a bar of ${tau.toFixed(2)}`}>
        <div className={`sbx__fill${risk !== null && risk >= tau ? " over" : ""}`} style={{ width: `${Math.min(1, risk ?? 0) * 100}%` }} />
        <div className="sbx__tick" style={{ left: `${tau * 100}%` }} />
      </div>
      <div className="sbx__framing">{framing === "high_risk_stall" ? "High-risk stall" : framing === "productive_struggle" ? "Productive struggle" : "Waiting for the first answer"}</div>
    </div>
  );
}

type Row = { s: { pauseMs: number }; problem: Problem; answer: string; verdict: Verdict };

function Entry({ i, r: row, said, why }: { i: number; r: Row; said: boolean; why: string }) {
  return (
    <div className={`sbx__entry${said ? " said" : ""}`}>
      <div className="sbx__q"><b>{i + 1}.</b> {row.problem.prompt}</div>
      <div className="sbx__a"><span className={row.verdict === "wrong" ? "bad" : "ok"}>{row.verdict === "wrong" ? "wrong" : "right"}</span> “{row.answer}” <span className="sbx__pause">after {secs(row.s.pauseMs)}</span></div>
      <div className="sbx__t">{said ? <>Hint: <i>{row.problem.hints[0]}</i></> : null}<span className="sbx__why">{why}</span></div>
    </div>
  );
}
