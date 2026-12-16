"use client";

import { useEffect, useState } from "react";
import "./practice.css";
import "./hero.css";

type Stats = { sessions_started: number; turns_paced: number; hints_held: number };

export default function StartHero() {
  const [st, setSt] = useState<Stats | null>(null);
  useEffect(() => {
    fetch("/api/practice-stats").then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && j.sessions_started > 0) setSt(j); }).catch(() => {});
  }, []);
  const n = (x: number) => x.toLocaleString("en-US");
  return (
    <section className="start" aria-labelledby="start-h">
      <div className="start__wrap">
        <h1 id="start-h">Work through math problems yourself, with hints instead of the answer.</h1>
        <p>Paste a screenshot of the problem you are stuck on, or type it. Then solve it one step at a time. No account, no extension.</p>
        <div className="start__cta">
          <a className="start__btn start__btn--ink" href="/practice">Paste a Problem &amp; Practice</a>
          <a className="start__btn" href="/tutor">For Tutors: Create Room Link</a>
        </div>
        <div className="start__pillrow">{st && <p className="start__pill">Practice sessions {n(st.sessions_started)} · Turns paced {n(st.turns_paced)} · Hints held {n(st.hints_held)}</p>}</div>
        <a className="start__more" href="#how-it-works">How it works ↓</a>
        <p className="start__research"><a href="/research#paper">Research: accepted to the CALE-AI workshop at AAAI, 2027.</a></p>
      </div>
    </section>
  );
}
