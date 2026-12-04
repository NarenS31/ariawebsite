"use client";

import { useEffect, useRef, useState } from "react";
import "./practice.css";
import bankJson from "../study/problems.json";
import type { Problem } from "../study/check";
import { addActive, decodeSet, receipt, ROOM_RE, MAX_PROBLEM_CHARS, type RoomSet } from "./room";

const BANK = bankJson as Problem[];
type Current = { problemId: string | null; text: string };
type Entry = { attempt: string; kind: string; message: string; question?: string; source?: string; checkedBy?: string };
type Session = { sid: string; obs: number[]; attempted: number; held: number; shown: number; requested: number; activeMs: number };
const KEY = "aria-practice-v1";

export default function PracticeApp() {
  const [room, setRoom] = useState<string | null>(null);
  const [set, setSet] = useState<RoomSet | null>(null);
  const [ai, setAi] = useState<boolean | null>(null);
  const [s, setS] = useState<Session | null>(null);
  const [cur, setCur] = useState<Current | null>(null);
  const [counted, setCounted] = useState(false);
  const [custom, setCustom] = useState(""), [attempt, setAttempt] = useState(""), [topic, setTopic] = useState("algebra");
  const [log, setLog] = useState<Entry[]>([]);
  const [selfFor, setSelfFor] = useState<string | null>(null);
  const [busy, setBusy] = useState(false), [err, setErr] = useState(""), [copied, setCopied] = useState(""), [done, setDone] = useState("");
  const last = useRef<number | null>(null);
  const started = useRef(false);

  useEffect(() => {
    const code = (new URLSearchParams(window.location.search).get("room") ?? "").toUpperCase();
    const r = ROOM_RE.test(code) ? code : null;
    setRoom(r);
    setSet(decodeSet(window.location.hash));
    let saved: Session | null = null;
    try { saved = JSON.parse(sessionStorage.getItem(`${KEY}:${r ?? ""}`) ?? "null"); } catch { /* ignore */ }
    setS(saved ?? { sid: crypto.randomUUID(), obs: [], attempted: 0, held: 0, shown: 0, requested: 0, activeMs: 0 });
  }, []);
  useEffect(() => { if (s) try { sessionStorage.setItem(`${KEY}:${room ?? ""}`, JSON.stringify(s)); } catch { /* ignore */ } }, [s, room]);

  function tick() {
    const now = Date.now(), prev = last.current;
    last.current = now;
    setS((x) => (x ? { ...x, activeMs: addActive(x.activeMs, prev, now) } : x));
  }
  function open(next: Current) {
    setCur(next); setLog([]); setAttempt(""); setCounted(false); setSelfFor(null); setErr(""); setDone("");
    last.current = Date.now();
    if (!started.current) {
      started.current = true;
      fetch("/api/tutor", { method: "POST", body: JSON.stringify({ action: "start" }) }).then((r) => r.json()).then((j) => setAi(!!j.aiAvailable)).catch(() => {});
    }
  }

  async function send(action: "attempt" | "ask", selfCheck?: "right" | "wrong") {
    if (!cur || !s || busy) return;
    const text = selfCheck ? selfFor! : attempt.trim();
    if (action === "attempt" && !text) return;
    tick(); setBusy(true); setErr("");
    try {
      const res = await fetch("/api/tutor", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, sessionId: s.sid, problemId: cur.problemId, problem: cur.text, attempt: text, observations: s.obs, counted, selfCheck: selfCheck ?? null }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Could not reach the tutor.");
      last.current = Date.now();
      if (j.kind === "need_self_check") { setSelfFor(text); return; }
      setSelfFor(null);
      setLog((l) => [...l, { attempt: action === "ask" ? "(asked for a question)" : text, kind: j.kind, message: j.message ?? "You asked, so here is a question:", question: j.question, source: j.source, checkedBy: j.checkedBy }]);
      const nowCounted = !counted && j.counted === true;
      setCounted(j.counted === true);
      setS((x) => x && ({ ...x, obs: j.observations, attempted: x.attempted + (nowCounted ? 1 : 0), held: x.held + (j.kind === "held" ? 1 : 0), shown: x.shown + (j.kind === "question" ? 1 : 0), requested: x.requested + (j.kind === "asked" ? 1 : 0) }));
      if (j.kind !== "unparsed" && action === "attempt") setAttempt("");
    } catch (e) { setErr(e instanceof Error ? e.message : "Could not reach the tutor."); } finally { setBusy(false); }
  }

  async function copyReceipt() {
    if (!s) return;
    const text = receipt({ room, ...s }, new Date().toLocaleDateString("en-CA"));
    setDone(text);
    try { await navigator.clipboard.writeText(text); setCopied("Copied. Paste it to your tutor."); } catch { setCopied("Select the text below and copy it."); }
  }

  const topics = [...new Set(BANK.map((p) => p.topic))];
  const canPaste = !set || set.allowPaste;
  return (
    <div className="prac">
      <p className="prac__eyebrow">Free practice · no sign-in{room ? ` · room ${room}` : ""}</p>
      <h1>{cur ? "Work it out. The tutor waits while you do." : "What are you working on?"}</h1>
      {!cur && (
        <>
          {set && (
            <section>
              <h2>Your tutor&apos;s problems</h2>
              <ol className="prac__list">{set.problems.map((p, i) => <li key={i}><button onClick={() => open({ problemId: null, text: p })}>{p}</button></li>)}</ol>
            </section>
          )}
          {canPaste && (
            <section>
              <h2>Paste or type your own</h2>
              <label htmlFor="own">Algebra, precalculus, calculus, physics or SAT math. Leave out names and anything personal.</label>
              <textarea id="own" rows={4} maxLength={MAX_PROBLEM_CHARS} value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="A ball is thrown upward at 12 m/s. How high does it go?" />
              <button className="prac__primary" disabled={!custom.trim()} onClick={() => open({ problemId: null, text: custom.trim() })}>Start this problem</button>
            </section>
          )}
          {!set && (
            <section>
              <h2>Or pick a checked problem</h2>
              <div className="prac__row">{topics.map((t) => <button key={t} aria-pressed={t === topic} onClick={() => setTopic(t)}>{t}</button>)}</div>
              <ol className="prac__list">{BANK.filter((p) => p.topic === topic).map((p) => <li key={p.id}><button onClick={() => open({ problemId: p.id, text: p.prompt })}>{p.prompt}</button></li>)}</ol>
            </section>
          )}
        </>
      )}
      {cur && (
        <section>
          <p className="prac__problem">{cur.text}</p>
          <ol className="prac__log" aria-live="polite">
            {log.map((e, i) => (
              <li key={i} className={`prac__entry prac__entry--${e.kind}`}>
                <p className="prac__you">{e.attempt}</p>
                <p>{e.message}</p>
                {e.question && <p className="prac__q">{e.question} <span>{e.source === "ai" ? "AI-written" : "scripted"}</span></p>}
                {e.checkedBy === "self" && <p className="prac__small">Checked by you.</p>}
              </li>
            ))}
          </ol>
          {selfFor ? (
            <div className="prac__self">
              <p>We could not check this automatically. Do you think your step is right?</p>
              <div className="prac__row"><button disabled={busy} onClick={() => send("attempt", "right")}>I think it is right</button><button disabled={busy} onClick={() => send("attempt", "wrong")}>It is wrong, or I am not sure</button><button onClick={() => setSelfFor(null)}>Edit my step</button></div>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); send("attempt"); }}>
              <label htmlFor="step">{cur.problemId ? "Your answer" : "Your next step or answer"}</label>
              <textarea id="step" rows={3} maxLength={600} value={attempt} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send("attempt"); } }} onChange={(e) => { setAttempt(e.target.value); tick(); }} />
              <div className="prac__row"><button className="prac__primary" type="submit" disabled={busy || !attempt.trim()}>{busy ? "Checking..." : "Submit"}</button><button type="button" disabled={busy} onClick={() => send("ask")}>I am stuck, ask me something</button></div>
            </form>
          )}
          <button className="prac__link" onClick={() => setCur(null)}>← Another problem</button>
        </section>
      )}
      {err && <p role="alert" className="prac__err">{err}</p>}
      {s && s.attempted > 0 && (
        <section className="prac__receipt">
          <p>{s.attempted} attempted · {s.held} hints held · {s.shown + s.requested} questions shown</p>
          <button onClick={copyReceipt}>Copy Session Receipt</button>
          {done && <><p role="status">{copied}</p><pre>{done}</pre></>}
        </section>
      )}
      <footer className="prac__fine">
        <p>The first two problems and problems after the ninth get a question on any wrong first try. In between, a timing rule fit on old student logs decides whether to stay quiet. Nothing here has been shown to improve learning.</p>
        {ai !== false && <p>Your problem and step may be sent to an AI provider (Anthropic or OpenAI) to check it and write a question. AI checks and questions can be wrong, and a question may still give away more than it should. If you are under 18, check with a parent, guardian or teacher before using it. <a href="/privacy#practice">Privacy</a></p>}
        {ai === false && <p>No AI is connected: questions are scripted, and you check your own steps on custom problems.</p>}
      </footer>
    </div>
  );
}
