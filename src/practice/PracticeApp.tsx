"use client";

import { useEffect, useRef, useState } from "react";
import "./practice.css";
import bankJson from "../study/problems.json";
import type { Problem } from "../study/check";
import { prepareImage } from "./image";
import { prettyMath } from "./core";
import ResearchBadge from "./ResearchBadge";
import { addActive, decodeSet, receipt, ROOM_RE, MAX_PROBLEM_CHARS, type RoomSet } from "./room";

const BANK = bankJson as Problem[];
type Current = { problemId: string | null; text: string; image?: string | null };
type Entry = { img?: string; attempt: string; kind: string; message: string; question?: string; source?: string; checkedBy?: string };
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
  const [pImg, setPImg] = useState<string | null>(null), [wImg, setWImg] = useState<string | null>(null), [imgErr, setImgErr] = useState(""), [over, setOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null), camRef = useRef<HTMLInputElement>(null);
  const target = useRef<"problem" | "work">("problem");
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

  async function attach(file: Blob | null | undefined, as: "problem" | "work") {
    if (!file) return;
    setImgErr("");
    try { const url = await prepareImage(file); if (as === "problem") setPImg(url); else setWImg(url); } catch (e) { setImgErr(e instanceof Error ? e.message : "Could not read that image."); }
  }
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const f = [...(e.clipboardData?.items ?? [])].find((i) => i.kind === "file" && i.type.startsWith("image/"))?.getAsFile();
      if (!f) return;                                  // plain text pastes behave normally
      e.preventDefault();
      attach(f, cur ? "work" : "problem");
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [cur]);   // eslint-disable-line react-hooks/exhaustive-deps

  function tick() {
    const now = Date.now(), prev = last.current;
    last.current = now;
    setS((x) => (x ? { ...x, activeMs: addActive(x.activeMs, prev, now) } : x));
  }
  function open(next: Current) {
    setCur(next); setLog([]); setAttempt(""); setWImg(null); setImgErr(""); setCounted(false); setSelfFor(null); setErr(""); setDone("");
    last.current = Date.now();
    if (!started.current) {
      started.current = true;
      fetch("/api/tutor", { method: "POST", body: JSON.stringify({ action: "start" }) }).then((r) => r.json()).then((j) => setAi(!!j.aiAvailable)).catch(() => {});
    }
  }

  async function send(action: "attempt" | "ask", selfCheck?: "right" | "wrong") {
    if (!cur || !s || busy) return;
    const text = selfCheck ? (selfFor ?? "") : attempt.trim();
    if (action === "attempt" && !text && !wImg) return;
    tick(); setBusy(true); setErr("");
    try {
      const res = await fetch("/api/tutor", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, sessionId: s.sid, problemId: cur.problemId, problem: cur.text, problemImage: cur.image ?? undefined, workImage: wImg ?? undefined, attempt: text, observations: s.obs, counted, selfCheck: selfCheck ?? null }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Could not reach the tutor.");
      last.current = Date.now();
      if (j.kind === "need_self_check") { setSelfFor(text); return; }
      setSelfFor(null);
      setLog((l) => [...l, { img: wImg ?? undefined, attempt: action === "ask" ? "(asked for a question)" : text || "(photo of your work)", kind: j.kind, message: j.message ?? "You asked, so here is a question:", question: j.question, source: j.source, checkedBy: j.checkedBy }]);
      const nowCounted = !counted && j.counted === true;
      setCounted(j.counted === true);
      setS((x) => x && ({ ...x, obs: j.observations, attempted: x.attempted + (nowCounted ? 1 : 0), held: x.held + (j.kind === "held" ? 1 : 0), shown: x.shown + (j.kind === "question" ? 1 : 0), requested: x.requested + (j.kind === "asked" ? 1 : 0) }));
      if (j.kind !== "unparsed" && action === "attempt") { setAttempt(""); setWImg(null); }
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
  const lastE = log[log.length - 1];
  const steps = log.filter((e) => e.kind !== "asked").length;
  const hud = !lastE ? { name: "Watching", note: "Work the first step. The tutor waits." }
    : lastE.kind === "held" ? { name: "Productive Struggle — Hints Held", note: "A timing rule is keeping quiet for now." }
    : lastE.kind === "question" || lastE.kind === "asked" ? { name: "Targeted Check-In", note: "One question, no answer." }
    : lastE.kind === "right" ? { name: "On track", note: "That step checked out." } : { name: "Watching", note: "Waiting for a readable step." };
  const Thumb = ({ src, onRemove, label }: { src: string; onRemove?: () => void; label: string }) => (
    <figure className="prac__thumb"><img src={src} alt={label} />{onRemove && <button type="button" onClick={onRemove} aria-label={`Remove ${label}`}>Remove</button>}</figure>
  );
  const pick = (as: "problem" | "work") => { target.current = as; fileRef.current?.click(); };
  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => { attach(e.target.files?.[0], target.current); e.target.value = ""; };

  return (
    <div className={`prac${cur ? " prac--split" : ""}`}>
      <ResearchBadge />
      <p className="prac__eyebrow">Free practice · no sign-in{room ? ` · room ${room}` : ""}</p>
      <h1>{cur ? "Work it out. The tutor waits while you do." : "What are you working on?"}</h1>
      <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={onFile} />
      <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
      {!cur && (
        <>
          {canPaste && (
            <section aria-labelledby="drop-h">
              <h2 id="drop-h">Paste Screenshot (<kbd>Ctrl</kbd>+<kbd>V</kbd> / <kbd>Cmd</kbd>+<kbd>V</kbd>), Upload Image, or Type Problem</h2>
              <div
                className={`prac__drop${over ? " prac__drop--over" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
                onDrop={(e) => { e.preventDefault(); setOver(false); attach([...e.dataTransfer.files].find((f) => f.type.startsWith("image/")), "problem"); }}
              >
                {pImg ? <Thumb src={pImg} label="problem screenshot" onRemove={() => setPImg(null)} /> : <p>Paste a screenshot anywhere on this page, drop an image here, or choose one. PNG, JPG or WebP, up to 4 MB; it is shrunk on your device first.</p>}
                <div className="prac__row"><button type="button" onClick={() => pick("problem")}>Upload image</button><button type="button" onClick={() => { target.current = "problem"; camRef.current?.click(); }}>Take photo</button></div>
              </div>
              {imgErr && <p role="alert" className="prac__err">{imgErr}</p>}
              <label htmlFor="own">…or type it. Algebra, precalculus, calculus, physics or SAT math. Leave out names and anything personal.</label>
              <textarea id="own" rows={3} maxLength={MAX_PROBLEM_CHARS} value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="A ball is thrown upward at 12 m/s. How high does it go?" />
              <button className="prac__primary" disabled={!custom.trim() && !pImg} onClick={() => open({ problemId: null, text: custom.trim(), image: pImg })}>Start this problem</button>
              <p className="prac__small">Images are sent to an AI provider for one turn so it can read them, then dropped. They are not saved by this site. Do not include your name, face or school.</p>
            </section>
          )}
          {set && (
            <section>
              <h2>Your tutor&apos;s problems</h2>
              <ol className="prac__list">{set.problems.map((p, i) => <li key={i}><button onClick={() => open({ problemId: null, text: p })}>{prettyMath(p)}</button></li>)}</ol>
            </section>
          )}
          {!set && (
            <section>
              <h2>Or pick a checked problem</h2>
              <div className="prac__row">{topics.map((t) => <button key={t} aria-pressed={t === topic} onClick={() => setTopic(t)}>{t}</button>)}</div>
              <ol className="prac__list">{BANK.filter((p) => p.topic === topic).map((p) => <li key={p.id}><button onClick={() => open({ problemId: p.id, text: p.prompt })}>{prettyMath(p.prompt)}</button></li>)}</ol>
            </section>
          )}
        </>
      )}
      {cur && (
        <div className="prac__grid">
          <aside className="prac__side" aria-label="Problem and pacing">
            {cur.image && <Thumb src={cur.image} label="the problem" />}
            {cur.text && <p className="prac__problem">{prettyMath(cur.text)}</p>}
            <div className={`prac__hud prac__hud--${lastE?.kind ?? "idle"}`} role="status" aria-live="polite">
              <p className="prac__hudname">ARIA-Pace · {hud.name}</p>
              <p className="prac__small">{hud.note} Step {steps + 1}{s && s.attempted > 0 ? ` · ${s.held} held · ${s.shown + s.requested} questions` : ""}</p>
            </div>
            <button type="button" disabled={busy} onClick={() => send("ask")}>I&apos;m Actually Stuck — Request Hint</button>
            <p className="prac__small">You get a guiding question, not the answer.</p>
            <button className="prac__link" onClick={() => setCur(null)}>← Another problem</button>
          </aside>
          <section className="prac__main" aria-label="Your work">
            <ol className="prac__log" aria-live="polite">
              {log.map((e, i) => (
                <li key={i} className={`prac__entry prac__entry--${e.kind}`}>
                  {e.img && <Thumb src={e.img} label="your work" />}
                  <p className="prac__you">{prettyMath(e.attempt)}</p>
                  <p>{e.message}</p>
                  {e.question && <p className="prac__q">{prettyMath(e.question)} <span>{e.source === "ai" ? "AI-written" : "scripted"}</span></p>}
                  {e.checkedBy === "self" && <p className="prac__small">Checked by you.</p>}
                </li>
              ))}
            </ol>
            {selfFor !== null ? (
              <div className="prac__self">
                <p>We could not check this automatically. Do you think your step is right?</p>
                <div className="prac__row"><button disabled={busy} onClick={() => send("attempt", "right")}>I think it is right</button><button disabled={busy} onClick={() => send("attempt", "wrong")}>It is wrong, or I am not sure</button><button onClick={() => setSelfFor(null)}>Edit my step</button></div>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); send("attempt"); }}>
                <label htmlFor="step">{cur.problemId ? "Your answer" : "Your next step or answer"}</label>
                <textarea id="step" rows={3} maxLength={600} value={attempt} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send("attempt"); } }} onChange={(e) => { setAttempt(e.target.value); tick(); }} />
                {!cur.problemId && (wImg ? <Thumb src={wImg} label="photo of your work" onRemove={() => setWImg(null)} /> : <p className="prac__small">Optional: paste (<kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>V</kbd>) or attach a photo of your handwritten scratch work.</p>)}
                {imgErr && <p role="alert" className="prac__err">{imgErr}</p>}
                <div className="prac__row">
                  <button className="prac__primary" type="submit" disabled={busy || (!attempt.trim() && !wImg)}>{busy ? "Checking..." : "Submit"}</button>
                  {!cur.problemId && <><button type="button" onClick={() => pick("work")}>Attach work image</button><button type="button" onClick={() => { target.current = "work"; camRef.current?.click(); }}>Take photo</button></>}
                </div>
              </form>
            )}
          </section>
        </div>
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
        {ai !== false && <p>Your problem, step and any image may be sent to an AI provider (Anthropic or OpenAI) to read and check it and write a question. Images are processed for that turn and not stored by this site. AI checks and questions can be wrong, can misread handwriting, and a question may still give away more than it should. If you are under 18, check with a parent, guardian or teacher before using it. <a href="/privacy#practice">Privacy</a></p>}
        {ai === false && <p>No AI is connected: questions are scripted, you check your own steps on custom problems, and images cannot be read.</p>}
      </footer>
    </div>
  );
}
