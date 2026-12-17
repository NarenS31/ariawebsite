"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import "./practice.css";
import bankJson from "../study/problems.json";
import type { Problem } from "../study/check";
import { prepareImage } from "./image";
import Hud from "./Hud";
import Tex from "./Math";
import ReplayCard from "./ReplayCard";
import ResearchBadge from "./ResearchBadge";
import { challengeText, challengeUrl, decodeChallenge, fromReplay, type Challenge } from "./challenge";
import { entryFrom, nudgesIn, stallsIn, stepCount, toRecs, type Entry } from "./ledger";
import { buildReplay, STATUS_LABEL, type Replay } from "./replay";
import { addActive, decodeSet, receipt, ROOM_RE, MAX_PROBLEM_CHARS, type RoomSet } from "./room";

const BANK = bankJson as Problem[];
type Current = { problemId: string | null; text: string; image?: string | null };
type Session = { sid: string; obs: number[]; attempted: number; held: number; shown: number; requested: number; activeMs: number; replays: Replay[] };
const KEY = "aria-practice-v2";
const STEP_CAP_MS = 180_000;

export default function PracticeApp() {
  const calm = useReducedMotion();
  const [room, setRoom] = useState<string | null>(null);
  const [set, setSet] = useState<RoomSet | null>(null);
  const [ai, setAi] = useState<boolean | null>(null);
  const [s, setS] = useState<Session | null>(null);
  const [cur, setCur] = useState<Current | null>(null);
  const [counted, setCounted] = useState(false);
  const [custom, setCustom] = useState(""), [attempt, setAttempt] = useState(""), [topic, setTopic] = useState("algebra");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [finished, setFinished] = useState(false);
  const [selfFor, setSelfFor] = useState<string | null>(null);
  const [pImg, setPImg] = useState<string | null>(null), [wImg, setWImg] = useState<string | null>(null), [imgErr, setImgErr] = useState(""), [over, setOver] = useState(false);
  const [challenge, setChallenge] = useState<Challenge | null>(null), [shared, setShared] = useState("");
  const [busy, setBusy] = useState(false), [err, setErr] = useState(""), [copied, setCopied] = useState(""), [done, setDone] = useState("");
  const fileRef = useRef<HTMLInputElement>(null), camRef = useRef<HTMLInputElement>(null);
  const target = useRef<"problem" | "work">("problem");
  const last = useRef<number | null>(null), stepStart = useRef<number>(0);
  const started = useRef(false);

  useEffect(() => {
    const code = (new URLSearchParams(window.location.search).get("room") ?? "").toUpperCase();
    const r = ROOM_RE.test(code) ? code : null;
    setRoom(r);
    setSet(decodeSet(window.location.hash));
    setChallenge(decodeChallenge(new URLSearchParams(window.location.search).get("challenge"), BANK.map((p) => p.id)));
    let saved: Session | null = null;
    try { saved = JSON.parse(sessionStorage.getItem(`${KEY}:${r ?? ""}`) ?? "null"); } catch { /* ignore */ }
    setS(saved ? { ...saved, replays: saved.replays ?? [] } : { sid: crypto.randomUUID(), obs: [], attempted: 0, held: 0, shown: 0, requested: 0, activeMs: 0, replays: [] });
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
    setCur(next); setEntries([]); setFinished(false); setAttempt(""); setWImg(null); setImgErr(""); setCounted(false); setSelfFor(null); setErr(""); setDone(""); setCopied(""); setShared("");
    last.current = Date.now(); stepStart.current = Date.now();
    if (!started.current) {
      started.current = true;
      fetch("/api/tutor", { method: "POST", body: JSON.stringify({ action: "start" }) }).then((r) => r.json()).then((j) => setAi(!!j.aiAvailable)).catch(() => {});
    }
  }
  /** Close out this problem: build its replay once and keep a statuses-only copy in the session for the receipt. */
  function complete(list: Entry[]) {
    if (finished || !stepCount(list)) { setFinished(true); return; }
    const rp = buildReplay(toRecs(list));
    setFinished(true);
    setS((x) => (x ? { ...x, replays: [...x.replays, rp].slice(-10) } : x));
  }
  function leave() {
    if (cur && !finished) complete(entries);
    setCur(null); setDone(""); setCopied("");
  }

  async function send(action: "attempt" | "ask", selfCheck?: "right" | "wrong") {
    if (!cur || !s || busy || finished) return;
    const text = selfCheck ? (selfFor ?? "") : attempt.trim();
    if (action === "attempt" && !text && !wImg) return;
    tick(); setBusy(true); setErr("");
    const now = Date.now(), ms = Math.min(now - stepStart.current, STEP_CAP_MS);
    try {
      const res = await fetch("/api/tutor", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action, sessionId: s.sid, problemId: cur.problemId, problem: cur.text, problemImage: cur.image ?? undefined, workImage: wImg ?? undefined,
          attempt: text, observations: s.obs, counted, selfCheck: selfCheck ?? null,
          stalls: stallsIn(entries), nudges: nudgesIn(entries), steps: entries.filter((e) => e.kind === "step" && e.text && !e.text.startsWith("(")).map((e) => e.text).slice(-12),
        }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Could not reach the tutor.");
      last.current = Date.now();
      if (j.kind === "need_self_check") { setSelfFor(text); return; }
      setSelfFor(null);
      const ask = action === "ask";
      const row = entryFrom(j, { ask, text: ask ? "" : text || "(photo of your work)", img: ask ? undefined : wImg ?? undefined, ms, n: ask ? stepCount(entries) : stepCount(entries) + 1 });
      const next = [...entries, row];
      setEntries(next);
      stepStart.current = Date.now();
      const nowCounted = !counted && j.counted === true;
      setCounted(j.counted === true);
      setS((x) => x && ({ ...x, obs: j.observations, attempted: x.attempted + (nowCounted ? 1 : 0), held: x.held + (j.kind === "held" ? 1 : 0), shown: x.shown + (j.kind === "question" ? 1 : 0), requested: x.requested + (j.kind === "asked" ? 1 : 0) }));
      if (j.kind !== "unparsed" && !ask) { setAttempt(""); setWImg(null); }
      if (j.kind === "right" && cur.problemId) complete(next);   // a bank problem's right answer is the final answer
    } catch (e) { setErr(e instanceof Error ? e.message : "Could not reach the tutor."); } finally { setBusy(false); }
  }

  async function copyReceipt() {
    if (!s) return;
    const text = receipt({ room, ...s }, new Date().toLocaleDateString("en-CA"), s.replays);
    setDone(text);
    try { await navigator.clipboard.writeText(text); setCopied("Copied. Paste it to your tutor."); } catch { setCopied("Select the text below and copy it."); }
  }

  const solved = !!entries.length && entries[entries.length - 1].status === "valid";
  async function share() {
    if (!replay || !cur) return;
    const c = fromReplay(replay, cur.problemId, solved);
    const url = challengeUrl(window.location.origin, c);
    const msg = `${challengeText(c)}. ${cur.problemId ? "Can you beat it?" : "Try a problem of your own."} ${url}`;
    try { await navigator.clipboard.writeText(msg); setShared("Challenge copied. Send it to a friend or study group."); } catch { setShared(msg); }
  }
  const replay = useMemo(() => (finished && stepCount(entries) ? buildReplay(toRecs(entries)) : null), [finished, entries]);
  const topics = [...new Set(BANK.map((p) => p.topic))];
  const canPaste = !set || set.allowPaste;
  const lastE = entries[entries.length - 1];
  const steps = stepCount(entries);
  const heldNow = entries.filter((e) => e.stage === 1).length;
  const lastSpoken = [...entries].reverse().find((e) => e.risk !== undefined);
  const hudStage = lastE && lastE.stage >= 1 ? lastE.stage : 0;
  const Thumb = ({ src, onRemove, label }: { src: string; onRemove?: () => void; label: string }) => (
    <figure className="prac__thumb"><img src={src} alt={label} width={640} height={360} />{onRemove && <button type="button" onClick={onRemove} aria-label={`Remove ${label}`}>Remove</button>}</figure>
  );
  const pick = (as: "problem" | "work") => { target.current = as; fileRef.current?.click(); };
  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => { attach(e.target.files?.[0], target.current); e.target.value = ""; };
  const fade = { initial: { opacity: 0, y: calm ? 0 : 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: calm ? 0 : 0.25 } };

  const Reply = ({ e }: { e: Entry }) => (
    <div className="prac__reply">
      {e.stage === 1 && <p className="prac__pill">{`Productive Struggle — Hints Held`}</p>}
      {e.stage === 1 && <p>{e.message.replace(/^Productive Struggle — Hints Held\.\s*/, "")}</p>}
      {e.stage >= 2 && (
        <div className={`prac__card prac__card--s${e.stage}`}>
          <p className="prac__stage">{e.stage === 2 ? "Stage 2 · Rule cue" : e.stage === 3 ? "Stage 3 · Pinpoint check" : "Stage 4 · Twin example"}</p>
          {e.example && <div className="prac__twin"><p className="prac__small">A new example with different numbers:</p><Tex text={e.example} className="prac__twinbody" /></div>}
          <p className="prac__q"><Tex text={e.question ?? ""} /> <span className="prac__src">{e.source === "ai" ? "AI-written" : "scripted"}</span></p>
        </div>
      )}
      {e.stage === 0 && e.message && <p>{e.message}</p>}
      {e.checkedBy === "self" && <p className="prac__small">Checked by you.</p>}
    </div>
  );

  return (
    <div className={`prac${cur ? " prac--split" : ""}`}>
      <ResearchBadge />
      <p className="prac__eyebrow">Free practice · no sign-in{room ? ` · room ${room}` : ""}</p>
      <h1>{cur ? "Work it out. The tutor waits while you do." : "What are you working on?"}</h1>
      <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={onFile} data-testid="file" />
      <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
      {!cur && (
        <>
          {challenge && (() => {
            const bp = challenge.p ? BANK.find((x) => x.id === challenge.p) : null;
            return (
              <section className="prac__challenge" aria-label="Challenge from a friend">
                <p className="prac__stage">A friend&apos;s challenge</p>
                <p><b>{challengeText(challenge)}</b></p>
                {bp ? <><p><Tex text={bp.prompt} className="prac__problem" /></p><button className="prac__primary" onClick={() => open({ problemId: bp.id, text: bp.prompt })}>Try the same problem</button></> : <p className="prac__small">Pick or paste a problem below and see how your own replay compares.</p>}
              </section>
            );
          })()}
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
              <ol className="prac__list">{set.problems.map((p, i) => <li key={i}><button onClick={() => open({ problemId: null, text: p })}><Tex text={p} /></button></li>)}</ol>
            </section>
          )}
          {!set && (
            <section>
              <h2>Or pick a checked problem</h2>
              <div className="prac__row">{topics.map((x) => <button key={x} aria-pressed={x === topic} onClick={() => setTopic(x)}>{x}</button>)}</div>
              <ol className="prac__list">{BANK.filter((p) => p.topic === topic).map((p) => <li key={p.id}><button onClick={() => open({ problemId: p.id, text: p.prompt })}><Tex text={p.prompt} /></button></li>)}</ol>
            </section>
          )}
        </>
      )}
      {cur && (
        <div className="prac__grid">
          <aside className="prac__side" aria-label="Problem and pacing">
            {cur.image && <Thumb src={cur.image} label="the problem" />}
            {cur.text && <Tex text={cur.text} className="prac__problem" />}
            <Hud stage={hudStage} status={lastE?.status ?? "idle"} risk={lastSpoken?.risk} tau={lastSpoken?.tau} steps={steps} held={heldNow} />
            <button type="button" disabled={busy || finished} onClick={() => send("ask")}>I&apos;m Actually Stuck — Request Hint</button>
            <p className="prac__small">You get a guiding question, not the answer. Ask again and the help changes.</p>
            {steps > 0 && !finished && <button type="button" onClick={() => complete(entries)}>Complete &amp; Review</button>}
            <button className="prac__link" onClick={leave}>← Another problem</button>
          </aside>
          <section className="prac__main" aria-label="Your derivation">
            <h2 className="prac__ledgerh">Step-by-step derivation</h2>
            <ol className="prac__ledger" aria-live="polite">
              <AnimatePresence initial={false}>
                {entries.map((e, i) => (
                  <motion.li key={i} layout={!calm} {...fade} className={`prac__line prac__line--${e.kind === "hint" ? "hint" : e.status}`}>
                    <div className="prac__linehead">
                      <b>{e.kind === "hint" ? "Hint request" : `Step ${e.n}`}</b>
                      {e.kind === "step" && <span className={`prac__badge2 prac__badge2--${e.status}`}>{STATUS_LABEL[e.status]}</span>}
                    </div>
                    {e.kind === "step" && (<>
                      {e.img && <Thumb src={e.img} label="your work" />}
                      <Tex text={e.text} className="prac__stepmath" />
                    </>)}
                    <Reply e={e} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ol>
            {replay && <ReplayCard replay={replay} copied={copied} onCopy={copyReceipt} onNext={leave} onShare={share} shared={shared} shareLine={challengeText(fromReplay(replay, cur.problemId, solved))} />}
            {!finished && (selfFor !== null ? (
              <div className="prac__self">
                <p>We could not check this automatically. Do you think your step is right?</p>
                <div className="prac__row"><button disabled={busy} onClick={() => send("attempt", "right")}>I think it is right</button><button disabled={busy} onClick={() => send("attempt", "wrong")}>It is wrong, or I am not sure</button><button onClick={() => setSelfFor(null)}>Edit my step</button></div>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); send("attempt"); }}>
                <label htmlFor="step">{cur.problemId ? "Your answer" : `Step ${steps + 1}: your next line or answer`}</label>
                <textarea id="step" rows={3} maxLength={600} value={attempt} placeholder="Type math like x^2 + 3x = 5, sqrt(x), (a+b)/(c)" onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send("attempt"); } }} onChange={(e) => { setAttempt(e.target.value); tick(); }} />
                {attempt.trim() && <p className="prac__preview" role="group" aria-label="Preview"><Tex text={attempt} /></p>}
                {!cur.problemId && (wImg ? <Thumb src={wImg} label="photo of your work" onRemove={() => setWImg(null)} /> : <p className="prac__small">Optional: paste (<kbd>Ctrl</kbd>/<kbd>Cmd</kbd>+<kbd>V</kbd>) or attach a photo of your handwritten scratch work.</p>)}
                {imgErr && <p role="alert" className="prac__err">{imgErr}</p>}
                <div className="prac__row">
                  <button className="prac__primary" type="submit" disabled={busy || (!attempt.trim() && !wImg)}>{busy ? "Checking..." : "Submit step"}</button>
                  {!cur.problemId && <><button type="button" onClick={() => pick("work")}>Attach work image</button><button type="button" onClick={() => { target.current = "work"; camRef.current?.click(); }}>Take photo</button></>}
                </div>
              </form>
            ))}
          </section>
        </div>
      )}
      {err && <p role="alert" className="prac__err">{err}</p>}
      {s && s.attempted > 0 && !replay && (
        <section className="prac__receipt">
          <p>{s.attempted} attempted · {s.held} hints held · {s.shown + s.requested} questions shown</p>
          <button onClick={copyReceipt}>Copy Session Receipt</button>
          {done && <><p role="status">{copied}</p><pre>{done}</pre></>}
        </section>
      )}
      {replay && done && <section className="prac__receipt"><pre data-testid="receipt">{done}</pre></section>}
      <footer className="prac__fine">
        <p>The first two problems and problems after the ninth get a question on any wrong first try. In between, a timing rule fit on old student logs decides whether to stay quiet on a first wrong try; after repeated failed tries the help escalates anyway. Nothing here has been shown to improve learning.</p>
        {ai !== false && <p>Your problem, steps and any image may be sent to an AI provider (Anthropic or OpenAI) to read and check them and write a question. Images are processed for that turn and not stored by this site. AI checks and questions can be wrong, can misread handwriting, and a question may still give away more than it should. If you are under 18, check with a parent, guardian or teacher before using it. <a href="/privacy#practice">Privacy</a></p>}
        {ai === false && <p>No AI is connected: questions are scripted, you check your own steps on custom problems, and images cannot be read.</p>}
      </footer>
    </div>
  );
}
