"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { KEYS_UNAVAILABLE } from "../availability";
import { useAvailable } from "../useAvailable";
import { highlight, type Lang } from "./highlight";
import "./integrate.css";

const PYTHON = `# pip install aria-pace   (after the first PyPI release; until then: pip install ./packages/aria-pace from the repo)
from ariapace import SessionState, should_intervene

state = SessionState(profile="quiet")
state.observe(correct=False, pause_ms=4200)      # one verified answer per problem; pause_ms is logged, never used
if should_intervene(state).speak:
    send_hint()                                  # your LLM call goes here`;

const OPENAI = `from ariapace.adapters import paced_openai

tutor = paced_openai(client, model="<your-model>", messages=build_hint_prompt, profile="quiet")
result = tutor.step(correct=False)               # the LLM is called only when the gate speaks
if result.hint:
    show(result.hint)`;

const LANG: Record<string, Lang> = { Python: "python", "OpenAI adapter": "python", curl: "bash" };

/* Small 16px line icons, drawn in currentColor. Decorative: the buttons carry their own text. */
const Icon = {
  copy: <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="2" /><path d="M10.5 3.5v-.25A1.75 1.75 0 0 0 8.75 1.5h-5.5A1.75 1.75 0 0 0 1.5 3.25v5.5c0 .97.78 1.75 1.75 1.75h.25" /></svg>,
  check: <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8.5 3.2 3L13 4.5" /></svg>,
  key: <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="5.25" cy="10.75" r="3.25" /><path d="m7.6 8.4 6-6M11.5 4.5l1.75 1.75M9.75 6.25l1.25 1.25" /></svg>,
  spin: <svg viewBox="0 0 16 16" aria-hidden="true" className="api__spin"><path d="M14 8a6 6 0 1 1-6-6" /></svg>,
  alert: <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.25" /><path d="M8 4.75v3.75M8 11.1v.15" /></svg>,
  lock: <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="2" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg>,
};

/** Write to the clipboard; false when the browser refuses (no permission, insecure context). */
async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}

/** Shows "done" for a moment after a successful copy, then returns to the resting state. */
function useFlash(ms = 1800) {
  const [on, setOn] = useState(false);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);
  return [on, (v: boolean) => {
    window.clearTimeout(t.current);
    setOn(v);
    if (v) t.current = window.setTimeout(() => setOn(false), ms);
  }] as const;
}

export default function IntegrateSection() {
  const origin = typeof window === "undefined" ? "https://aria-learning.org" : window.location.origin;
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [keyErr, setKeyErr] = useState("");
  const [keyBusy, setKeyBusy] = useState(false);
  const keysAvailable = useAvailable("/api/keys");
  const [keyCopied, setKeyCopied] = useFlash();
  async function makeKey() {
    setKeyBusy(true); setKeyErr(""); setKeyCopied(false);
    try {
      const res = await fetch("/api/keys", { method: "POST" });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Could not issue a key.");
      setApiKey(j.key);
    } catch (e) { setKeyErr(e instanceof Error ? e.message : "Could not issue a key."); } finally { setKeyBusy(false); }
  }
  const curl = `curl -s ${origin}/api/pace \\
${apiKey ? `  -H 'Authorization: Bearer ${apiKey}' \\\n` : ""}  -H 'Content-Type: application/json' \\
  -d '{"profile":"quiet","observations":[0,1,0,0]}'
# observations: 1 = verified right, 0 = verified wrong (first try on each problem)
# -> {"speak":false,"reason":"wrong_risk_lt_tau","risk":0.55,"tau":0.57,"framing":"productive_struggle",...}`;
  const tabs = { Python: PYTHON, "OpenAI adapter": OPENAI, curl } as const;
  type Tab = keyof typeof tabs;
  const names = Object.keys(tabs) as Tab[];
  const [tab, setTab] = useState<Tab>("Python");
  const [copied, setCopied] = useFlash();

  // One pill sits behind the selected tab and glides to the next one (measured, so tab widths can differ).
  const listRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLSpanElement | null>(null);
  const placed = useRef(false);
  useLayoutEffect(() => {
    const place = () => {
      const list = listRef.current, pill = pillRef.current;
      const el = list?.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!list || !pill || !el) return;
      pill.classList.toggle("is-instant", !placed.current);
      pill.style.width = `${el.offsetWidth}px`;
      pill.style.transform = `translateX(${el.offsetLeft}px)`;
      list.classList.add("has-pill");
      placed.current = true;
    };
    place();
    const ro = new ResizeObserver(() => { placed.current = false; place(); });
    if (listRef.current) ro.observe(listRef.current);
    return () => ro.disconnect();
  }, [tab]);

  const choose = (k: Tab, focus = false) => {
    setTab(k); setCopied(false);
    if (focus) listRef.current?.querySelector<HTMLElement>(`#api-tab-${names.indexOf(k)}`)?.focus();
  };
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = names.indexOf(tab);
    const next = e.key === "ArrowRight" ? (i + 1) % names.length : e.key === "ArrowLeft" ? (i + names.length - 1) % names.length
      : e.key === "Home" ? 0 : e.key === "End" ? names.length - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    choose(names[next], true);
  };

  const lines = highlight(tabs[tab], LANG[tab]);
  const shownErr = keyErr || (keysAvailable ? "" : KEYS_UNAVAILABLE);
  const state = apiKey !== null ? "done" : keyBusy ? "busy" : shownErr ? "error" : "idle";

  return (
    <section className="api" id="integrate" aria-labelledby="int-h">
      <div className="api__wrap">
        <div className="api__head api__rise" style={{ "--i": 0 } as CSSProperties}>
          <p className="sbx__eyebrow">API and integrate</p>
          <h1 id="int-h">Three lines to gate your own tutor</h1>
          <p className="api__lede">Zero-dependency Python package, plus a stateless endpoint that runs the same frozen policy. Nothing you send is stored.</p>
        </div>

        <div className="api__panel api__rise" style={{ "--i": 1 } as CSSProperties}>
          <div className="api__bar">
            <span className="api__dots" aria-hidden="true"><i /><i /><i /></span>
            <div className="api__tabs" role="tablist" aria-label="Code sample" ref={listRef} onKeyDown={onTabKey}>
              <span className="api__pill" ref={pillRef} aria-hidden="true" />
              {names.map((k, i) => (
                <button
                  key={k} id={`api-tab-${i}`} type="button" role="tab" aria-selected={k === tab} aria-controls="api-code"
                  tabIndex={k === tab ? 0 : -1} className="api__tab" onClick={() => choose(k)}
                >{k}</button>
              ))}
            </div>
          </div>
          <div className="api__code" id="api-code" role="tabpanel" aria-labelledby={`api-tab-${names.indexOf(tab)}`} tabIndex={0}>
            <pre key={tab}><code>{lines.map((ln, n) => (
              <span className="api__ln" key={n}>
                {ln.map((t, j) => t.kind === "plain" ? t.text : <span key={j} className={`tk-${t.kind}`}>{t.text}</span>)}
                {n < lines.length - 1 ? "\n" : null}
              </span>
            ))}</code></pre>
          </div>
          <button
            type="button" className="api__btn api__btn--ghost api__copy" data-done={copied || undefined}
            onClick={async () => setCopied(await copyText(tabs[tab]))}
          >
            <span className="api__swap" aria-hidden="true">{Icon.copy}{Icon.check}</span>
            <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>

        <div className="api__key api__rise" data-state={state} style={{ "--i": 2 } as CSSProperties}>
          <div className="api__keyrow">
            {apiKey === null ? (
              <>
                <span className="api__keyfield is-empty" aria-hidden="true">{Icon.lock}<i /></span>
                <button type="button" className="api__btn api__btn--primary" onClick={makeKey} disabled={keyBusy || !keysAvailable} aria-busy={keyBusy || undefined}>
                  {keyBusy ? Icon.spin : Icon.key}{keyBusy ? "Generating..." : "Generate free API key"}
                </button>
              </>
            ) : (
              <>
                <code className="api__keyfield api__keyval" aria-label="Your API key">{apiKey}</code>
                <button
                  type="button" className="api__btn api__btn--ghost" data-done={keyCopied || undefined}
                  onClick={async () => setKeyCopied(await copyText(apiKey))}
                >
                  <span className="api__swap" aria-hidden="true">{Icon.copy}{Icon.check}</span>
                  <span aria-live="polite">{keyCopied ? "Key copied" : "Copy key"}</span>
                </button>
              </>
            )}
          </div>
          {apiKey !== null && (
            <p className="api__fine api__note">Copy it now: it is shown once, and only a hash is stored. Send it as <code>Authorization: Bearer ...</code>. It just counts your requests; the anonymous endpoint works without it.</p>
          )}
          {shownErr && <p role="alert" className="api__fine api__err">{Icon.alert}<span>{shownErr}</span></p>}
          <p className="api__fine api__nosign">No signup, no email, no login.</p>
        </div>

        <p className="api__fine api__disclaim api__rise" style={{ "--i": 3 } as CSSProperties}>Research software evaluated by log replay. No claim about learning or classroom effectiveness.</p>
      </div>
    </section>
  );
}
