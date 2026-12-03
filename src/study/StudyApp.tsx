"use client";

import { useEffect, useRef, useState } from "react";
import "./study.css";
import problemsJson from "./problems.json";
import { checkAnswer, type Problem, type Verdict } from "./check";
import { immediateBaseline, riskOf, shouldIntervene } from "../pace/policy";

const BANK = problemsJson as Problem[];
const STUDY_IDS = ["alg-01", "alg-05", "trig-01", "trig-04", "calc-01", "calc-02", "calc-06", "calc-07"]; // the 8 featured problems
const PROFILE = "quiet" as const;
const CONSENT_VERSION = "adult-v1-draft";
const ETHICS_REF = process.env.NEXT_PUBLIC_STUDY_ETHICS_REF;
const KEY = "aria-study-v1";

type Condition = "aria_pace" | "immediate_baseline";
type EventRow = {
  participant_id: string; condition: Condition; problem_id: string; problem_index: number;
  keystroke_pause_ms: number | null; first_response_ms: number | null; time_on_task_ms: number; solved: boolean; attempts: number;
  first_attempt_correct: boolean | null; risk_at_first_attempt: number | null; hint_triggered_by: "system" | "user_request" | null;
  system_hints: number; user_hints: number; helpfulness_1_5: number; annoyance_1_5: number;
};
type Saved = { pid: string; condition: Condition; order: string[]; idx: number; obs: number[]; log: EventRow[] };
type Work = {
  shownAt: number; attempts: number; firstDone: boolean; firstResponseMs: number | null; keyPause: number | null; risk: number | null; firstCorrect: boolean | null;
  firstWrong: boolean; hints: string[]; firstTrigger: "system" | "user_request" | null; sys: number; usr: number; endMs: number | null; solved: boolean;
};

function seeded(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x6d2b79f5 | 0), ((h ^ (h >>> 13)) >>> 0) / 4294967296);
}
function shuffled(ids: string[], seed: string) {
  const r = seeded(seed), a = [...ids];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const fresh = (): Work => ({ shownAt: Date.now(), attempts: 0, firstDone: false, firstResponseMs: null, keyPause: null, risk: null, firstCorrect: null, firstWrong: false, hints: [], firstTrigger: null, sys: 0, usr: 0, endMs: null, solved: false });

export default function StudyApp() {
  const [saved, setSaved] = useState<Saved | null>(null);
  const [phase, setPhase] = useState<"consent" | "intro" | "work" | "rate" | "done">("consent");
  const [agree, setAgree] = useState(false), [age, setAge] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const [w, setW] = useState<Work>(fresh);
  const [input, setInput] = useState(""), [msg, setMsg] = useState(""), [help, setHelp] = useState(0), [ann, setAnn] = useState(0), [warn, setWarn] = useState("");
  const keys = useRef<{ last: number | null; maxGap: number }>({ last: null, maxGap: 0 });
  const debug = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("debug") === "1";

  useEffect(() => {
    try {
      const s = sessionStorage.getItem(KEY);
      if (s) { const p = JSON.parse(s) as Saved; setSaved(p); setPhase(p.idx >= p.order.length ? "done" : "work"); setW(fresh()); }
    } catch { /* ignore */ }
  }, []);
  function persist(s: Saved) { setSaved(s); try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ } }

  async function start() {
    setBusy(true); setErr("");
    try {
      const res = await fetch("/api/study/start", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ consent: true, age18: true, consentVersion: CONSENT_VERSION }) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Could not start.");
      persist({ pid: j.participantId, condition: j.condition, order: shuffled(STUDY_IDS, j.participantId), idx: 0, obs: [], log: [] });
      setPhase("intro");
    } catch (e) { setErr(e instanceof Error ? e.message : "Could not start."); } finally { setBusy(false); }
  }

  const problem = saved && saved.idx < saved.order.length ? BANK.find((p) => p.id === saved.order[saved.idx])! : null;

  function beginProblem() { setW(fresh()); setInput(""); setMsg(""); setHelp(0); setAnn(0); keys.current = { last: null, maxGap: 0 }; setPhase("work"); }
  function onKey() {
    const t = performance.now();
    if (!w.firstDone && keys.current.last !== null) keys.current.maxGap = Math.max(keys.current.maxGap, t - keys.current.last);
    keys.current.last = t;
  }
  function giveHint(by: "system" | "user_request", cur: Work): Work {
    if (!problem) return cur;
    const next = problem.hints[cur.hints.length];
    if (next === undefined) { setMsg("There are no more hints for this problem."); return cur; }
    return { ...cur, hints: [...cur.hints, next], firstTrigger: cur.firstTrigger ?? by, sys: cur.sys + (by === "system" ? 1 : 0), usr: cur.usr + (by === "user_request" ? 1 : 0) };
  }

  function submit() {
    if (!saved || !problem) return;
    const verdict: Verdict = checkAnswer(problem, input);
    if (verdict === "unparsed") { setMsg("We could not read that. Type just your answer, for example x = 3 or 2x + 1."); return; }
    let cur = { ...w, attempts: w.attempts + 1 };
    let obs = saved.obs;
    if (!w.firstDone) {
      obs = [...saved.obs, verdict === "wrong" ? 0 : 1]; // the unit the frozen policy was fit on: first try on each problem
      cur = { ...cur, firstDone: true, firstResponseMs: Math.round(Date.now() - w.shownAt), keyPause: keys.current.last === null ? null : Math.round(keys.current.maxGap),
        risk: riskOf(obs), firstCorrect: verdict === "correct", firstWrong: verdict === "wrong" };
      persist({ ...saved, obs });
    }
    if (verdict === "correct") { setW({ ...cur, solved: true, endMs: Date.now() - w.shownAt }); setMsg("Correct."); setPhase("rate"); return; }
    if (verdict === "partial") { setW(cur); setMsg("Part of the answer is right. Is there another?"); return; }
    // wrong: decide whether the tutor speaks. Control speaks on every verified wrong step; treatment uses the frozen gate.
    const forDecision = cur.firstWrong ? obs : [...saved.obs, 0];
    const speak = saved.condition === "aria_pace" ? shouldIntervene(forDecision, PROFILE).speak : immediateBaseline(forDecision, PROFILE).speak;
    cur = speak ? giveHint("system", cur) : cur;
    setW(cur); setMsg(speak ? "Not quite. Here is a hint." : "Not quite. Try again, or ask for a hint if you want one.");
  }
  function requestHint() { setW((c) => giveHint("user_request", c)); }
  function skip() { setW((c) => ({ ...c, solved: false, endMs: Date.now() - c.shownAt })); setPhase("rate"); }

  async function saveRatings() {
    if (!saved || !problem || !help || !ann) return;
    const row: EventRow = {
      participant_id: saved.pid, condition: saved.condition, problem_id: problem.id, problem_index: saved.idx,
      keystroke_pause_ms: w.keyPause, first_response_ms: w.firstResponseMs, time_on_task_ms: Math.min(7_200_000, Math.round(w.endMs ?? Date.now() - w.shownAt)),
      solved: w.solved, attempts: w.attempts, first_attempt_correct: w.firstCorrect, risk_at_first_attempt: w.risk, hint_triggered_by: w.firstTrigger,
      system_hints: w.sys, user_hints: w.usr, helpfulness_1_5: help, annoyance_1_5: ann,
    };
    setBusy(true); setWarn("");
    let ok = false;
    for (let t = 0; t < 2 && !ok; t++) {
      try { ok = (await fetch("/api/study/event", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(row) })).ok; } catch { ok = false; }
    }
    if (!ok) setWarn("We could not reach the server, so this answer is saved only on your device. Please use Download my session log at the end and send it to us.");
    const next = { ...saved, idx: saved.idx + 1, log: [...saved.log, row] };
    persist(next); setBusy(false);
    if (next.idx >= next.order.length) setPhase("done"); else beginProblem();
  }
  function download() {
    if (!saved) return;
    const lines = [{ participant_id: saved.pid, condition: saved.condition, consent_version: CONSENT_VERSION }, ...saved.log].map((r) => JSON.stringify(r)).join("\n") + "\n";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines], { type: "application/x-ndjson" }));
    a.download = `aria-study-${saved.pid.slice(0, 8)}.jsonl`; a.click();
  }

  return (
    <main className="study">
      {phase === "consent" && (
        <section>
          <h1>Adult validation study: consent</h1>
          <p>This study tests when a math tutor should give hints. You will solve {STUDY_IDS.length} short algebra, trigonometry and calculus problems (about 15 minutes) and rate the help you get after each one.</p>
          <ul>
            <li><b>You must be 18 or older.</b></li>
            <li>It is voluntary. You can stop at any time by closing the page; nothing more will be recorded.</li>
            <li>We record your answers, how long you take, how long you pause while typing, hints, and your ratings. We do not ask for your name or email, and we do not store your IP address. Your data is tied only to a random ID.</li>
            <li>You may use paper. Please do not use calculators that solve equations, AI tools, or search.</li>
            <li>This is research on a prototype. It is not a test of you, and it will not teach or grade you.</li>
          </ul>
          <p className="study__ethics">Ethics review reference: {ETHICS_REF ?? "NOT YET ASSIGNED. Do not open this study to participants."}</p>
          <label><input type="checkbox" checked={age} onChange={(e) => setAge(e.target.checked)} /> I confirm that I am 18 years old or older.</label>
          <label><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /> I have read this and agree to take part.</label>
          {err && <p role="alert" className="study__err">{err}</p>}
          <button disabled={!age || !agree || busy} onClick={start}>{busy ? "Starting..." : "Start the study"}</button>
        </section>
      )}
      {phase === "intro" && (
        <section>
          <h1>How it works</h1>
          <p>Type your answer and press Submit. A tutor may offer a hint when you get something wrong, and you can ask for a hint at any time. After each problem you rate the help in two quick questions. If you are stuck, you can skip.</p>
          <p>Write answers like <code>x = 3</code>, <code>x = 2 or x = 5</code>, <code>2x^2 + 1</code>, or <code>sin(x)</code>.</p>
          <button onClick={beginProblem}>Begin</button>
        </section>
      )}
      {(phase === "work" || phase === "rate") && saved && problem && (
        <section>
          <p className="study__progress">Problem {saved.idx + 1} of {saved.order.length}</p>
          <h1 className="study__prompt">{problem.prompt}</h1>
          {phase === "work" ? (
            <>
              <form onSubmit={(e) => { e.preventDefault(); submit(); }}>
                <label htmlFor="ans">Your answer</label>
                <input id="ans" autoFocus autoComplete="off" spellCheck={false} value={input} onKeyDown={onKey} onChange={(e) => setInput(e.target.value)} />
                <div className="study__row"><button type="submit" disabled={!input.trim()}>Submit</button><button type="button" onClick={requestHint}>Ask for a hint</button><button type="button" onClick={skip}>I am stuck, skip</button></div>
              </form>
              <p role="status" aria-live="polite" className="study__msg">{msg}</p>
              {w.hints.length > 0 && <ol className="study__hints">{w.hints.map((h, i) => <li key={i}>{h}</li>)}</ol>}
            </>
          ) : (
            <>
              <p role="status">{w.solved ? "Correct." : "Skipped."} Two quick questions about the help on this problem.</p>
              <Scale name="help" label="How helpful was the help you got, or could have got? (1 = not at all, 5 = very)" value={help} set={setHelp} />
              <Scale name="ann" label="How annoying were the tutor's interruptions? (1 = not at all, 5 = very)" value={ann} set={setAnn} />
              <button disabled={!help || !ann || busy} onClick={saveRatings}>{busy ? "Saving..." : saved.idx + 1 >= saved.order.length ? "Finish" : "Next problem"}</button>
            </>
          )}
          {debug && <pre className="study__debug">{JSON.stringify({ condition: saved.condition, obs: saved.obs, risk: w.risk, attempts: w.attempts }, null, 1)}</pre>}
        </section>
      )}
      {phase === "done" && saved && (
        <section>
          <h1>Thank you</h1>
          <p>You finished all {saved.order.length} problems. Your random participant ID is <code>{saved.pid}</code>. Keep it if you want to ask us to delete your data.</p>
          {warn && <p role="alert" className="study__err">{warn}</p>}
          <button onClick={download}>Download my session log</button>
          <p className="study__fine">This is research on a prototype. It does not show whether the tutor helps anyone learn.</p>
        </section>
      )}
      {warn && phase !== "done" && <p role="alert" className="study__err">{warn}</p>}
    </main>
  );
}

function Scale({ name, label, value, set }: { name: string; label: string; value: number; set: (n: number) => void }) {
  return (
    <fieldset className="study__scale">
      <legend>{label}</legend>
      {[1, 2, 3, 4, 5].map((n) => <label key={n}><input type="radio" name={name} checked={value === n} onChange={() => set(n)} /> {n}</label>)}
    </fieldset>
  );
}
