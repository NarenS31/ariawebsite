"use client";

import { useEffect, useState } from "react";
import "./practice.css";
import "./hero.css";
import ResearchBadge from "./ResearchBadge";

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
        <ResearchBadge />
        <h1 id="start-h">Practice math with a tutor built to ask, not tell.</h1>
        <p>Paste a screenshot of any homework problem, or type it. No account, no extension.</p>
        <div className="start__cta">
          <a className="start__btn start__btn--ink" href="/practice">Paste a Problem &amp; Practice</a>
          <a className="start__btn" href="/tutor">For Tutors: Create Room Link</a>
        </div>
        <div className="start__pillrow">{st && <p className="start__pill">Practice sessions {n(st.sessions_started)} · Turns paced {n(st.turns_paced)} · Hints held {n(st.hints_held)}</p>}</div>
        <a className="start__more" href="#how-it-works">Or see how it decides ↓</a>
      </div>
    </section>
  );
}
