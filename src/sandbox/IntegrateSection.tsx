"use client";

import { useState } from "react";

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

export default function IntegrateSection() {
  const origin = typeof window === "undefined" ? "https://arialearning.org" : window.location.origin;
  const curl = `curl -s ${origin}/api/pace \\
  -H 'Content-Type: application/json' \\
  -d '{"profile":"quiet","observations":[0,1,0,0]}'
# observations: 1 = verified right, 0 = verified wrong (first try on each problem)
# -> {"speak":false,"reason":"wrong_risk_lt_tau","risk":0.55,"tau":0.57,"framing":"productive_struggle",...}`;
  const tabs = { Python: PYTHON, "OpenAI adapter": OPENAI, curl } as const;
  const [tab, setTab] = useState<keyof typeof tabs>("Python");
  const [copied, setCopied] = useState(false);
  return (
    <section className="sbx sbx--int" id="integrate" aria-labelledby="int-h">
      <div className="sbx__wrap">
        <p className="sbx__eyebrow">API and integrate</p>
        <h2 id="int-h">Three lines to gate your own tutor</h2>
        <p className="sbx__lede">Zero-dependency Python package, plus a stateless endpoint that runs the same frozen policy. Nothing you send is stored.</p>
        <div className="sbx__tabs" role="tablist">
          {(Object.keys(tabs) as Array<keyof typeof tabs>).map((k) => <button key={k} role="tab" aria-selected={k === tab} className={k === tab ? "on" : ""} onClick={() => { setTab(k); setCopied(false); }}>{k}</button>)}
        </div>
        <pre className="sbx__code"><code>{tabs[tab]}</code></pre>
        <button onClick={async () => { await navigator.clipboard.writeText(tabs[tab]); setCopied(true); }}>{copied ? "Copied" : "Copy"}</button>
        <p className="sbx__fine">Research software evaluated by log replay. No claim about learning or classroom effectiveness.</p>
      </div>
    </section>
  );
}
