"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { STAGE_NAME, type Stage } from "./ladder";

type Props = { stage: 0 | Stage; status: "idle" | "valid" | "check" | "next"; risk?: number; tau?: number; steps: number; held: number };

const TITLE = { idle: "Watching", valid: "On track", check: "", next: "Waiting for a readable step" } as const;

/** The pacing readout: where the ladder is, and the rule's own risk number against its threshold. */
export default function Hud({ stage, status, risk, tau, steps, held }: Props) {
  const calm = useReducedMotion();
  const name = stage >= 1 ? STAGE_NAME[stage as Stage] : TITLE[status];
  const dur = calm ? 0 : 0.28;
  return (
    <div className={`prac__hud prac__hud--s${stage}`} role="status" aria-live="polite">
      <p className="prac__hudlabel">ARIA-Pace</p>
      <div className="prac__hudname">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={name} initial={{ opacity: 0, y: calm ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: calm ? 0 : -6 }} transition={{ duration: dur }}>{name}</motion.span>
        </AnimatePresence>
      </div>
      <ol className="prac__ladder" aria-label="Hint ladder">
        {([1, 2, 3, 4] as Stage[]).map((n) => (
          <li key={n} aria-current={stage === n ? "step" : undefined} className={stage === n ? "is-on" : stage > n ? "is-past" : ""}>
            <motion.span layout={!calm} animate={{ scale: stage === n && !calm ? 1.08 : 1 }} transition={{ duration: dur }}>{n}</motion.span>
            <small>{["Hold", "Rule cue", "Pinpoint", "Twin"][n - 1]}</small>
          </li>
        ))}
      </ol>
      {risk !== undefined && tau !== undefined && (
        <div className="prac__meter" aria-label={`Risk ${risk.toFixed(2)} against threshold ${tau.toFixed(2)}`}>
          <div className="prac__track">
            <motion.div className={`prac__fill${risk >= tau ? " is-over" : ""}`} initial={false} animate={{ width: `${Math.min(100, Math.max(2, risk * 100))}%` }} transition={{ duration: dur }} />
            <span className="prac__tau" style={{ left: `${tau * 100}%` }} />
          </div>
          <p className="prac__small">Risk {risk.toFixed(2)} · speak threshold {tau.toFixed(2)} (quiet profile)</p>
        </div>
      )}
      <p className="prac__small">Step {steps + 1} · {held} held</p>
    </div>
  );
}
