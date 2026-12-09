"use client";

import { motion, useReducedMotion } from "framer-motion";
import { fmtDuration, STATUS_LABEL, type Replay } from "./replay";
import { STAGE_NAME } from "./ladder";

/** Post-problem timeline: how the student worked, not what they wrote. */
export default function ReplayCard({ replay, onCopy, onNext, onShare, copied, shared, shareLine }: { replay: Replay; onCopy: () => void; onNext: () => void; onShare: () => void; copied: string; shared: string; shareLine: string }) {
  const calm = useReducedMotion();
  const firstIdx = replay.steps.findIndex((r) => (r.kind === "step" && r.stage >= 2) || r.kind === "hint");
  const tiles: [string, string][] = [
    ["Thinking time", fmtDuration(replay.thinkingMs)],
    ["Self-corrections, no hint", String(replay.selfCorrections)],
    ["Hints held by ARIA-Pace", String(replay.held)],
    ["First intervention", replay.interventionAt === null ? "None" : replay.interventionAt === 0 ? "Before Step 1" : `Step ${replay.interventionAt}`],
  ];
  return (
    <motion.section className="prac__replay" aria-labelledby="replay-h" initial={{ opacity: 0, y: calm ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: calm ? 0 : 0.35 }}>
      <h2 id="replay-h">Thinking replay</h2>
      <dl className="prac__tiles">{tiles.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <ol className="prac__timeline">
        {replay.steps.map((r, i) => (
          <motion.li key={i} className={`prac__node prac__node--${r.kind === "hint" ? "hint" : r.status}`} initial={{ opacity: 0, x: calm ? 0 : -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: calm ? 0 : i * 0.05, duration: calm ? 0 : 0.25 }}>
            <b>{r.kind === "hint" ? `Hint requested${r.n ? ` after Step ${r.n}` : ""}` : `Step ${r.n}`}</b>
            {r.kind === "step" && <span>{STATUS_LABEL[r.status]}</span>}
            {r.stage !== 0 && <span className="prac__chip">{STAGE_NAME[r.stage]}</span>}
            <span className="prac__small">{fmtDuration(r.ms)}</span>
            {i === firstIdx && <em>Intervention triggered here</em>}
          </motion.li>
        ))}
      </ol>
      <p className="prac__small">Statuses and timing only; your steps are not in the replay or the receipt. Thinking time counts each pause up to 3 minutes. Self-reported by your browser, not a grade.</p>
      <div className="prac__row"><button className="prac__primary" onClick={onCopy}>Copy Session Receipt</button><button onClick={onShare}>Challenge a Friend / Share Replay</button><button onClick={onNext}>Another problem</button></div>
      <p className="prac__small">The share link carries only: {shareLine}. No steps, names or photos.</p>
      {shared && <p role="status" data-testid="shared">{shared}</p>}
      {copied && <p role="status">{copied}</p>}
    </motion.section>
  );
}
