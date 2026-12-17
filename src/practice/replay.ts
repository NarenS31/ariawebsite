// Thinking replay: what the student did, in order, without what they wrote. Statuses and durations only.
import type { Stage } from "./ladder.ts";

export type Status = "valid" | "check" | "next";
export const STATUS_LABEL: Record<Status, string> = { valid: "Equivalent / Valid Progress", check: "Check Sign or Algebra", next: "Needs Next Step" };

export type StepRec = { kind: "step" | "hint"; n: number; status: Status; stage: 0 | Stage; ms: number };
export type Replay = { steps: StepRec[]; thinkingMs: number; selfCorrections: number; held: number; hintsRequested: number; interventionAt: number | null };

export function buildReplay(recs: StepRec[]): Replay {
  const steps = recs.filter((r) => r.kind === "step");
  let selfCorrections = 0;
  steps.forEach((r, i) => { if (i > 0 && r.status === "valid" && steps[i - 1].status === "check" && steps[i - 1].stage <= 1) selfCorrections++; });
  const first = recs.find((r) => (r.kind === "step" && r.stage >= 2) || r.kind === "hint");
  return {
    steps: recs,
    thinkingMs: recs.reduce((a, r) => a + r.ms, 0),
    selfCorrections,
    held: steps.filter((r) => r.stage === 1).length,
    hintsRequested: recs.filter((r) => r.kind === "hint").length,
    interventionAt: first ? first.n : null,
  };
}

export const fmtDuration = (ms: number): string => {
  const total = Math.round(ms / 1000), m = Math.floor(total / 60), s = total % 60; // round first, so 119.6 s is "2 min 0 s", not "1 min 60 s"
  return m ? `${m} min ${s} s` : `${s} s`;
};

const STAGE_TEXT = ["", "held, tutor stayed quiet", "rule cue", "pinpoint check", "twin example"];
export function replayLines(r: Replay, label: string): string[] {
  const out = [
    `${label}: ${r.steps.filter((x) => x.kind === "step").length} steps, thinking time ${fmtDuration(r.thinkingMs)}`,
    `  Self-corrections without a hint: ${r.selfCorrections}`,
    `  Hints held by ARIA-Pace: ${r.held}`,
    `  Hints the student asked for: ${r.hintsRequested}`,
    `  First intervention: ${r.interventionAt === null ? "none" : r.interventionAt === 0 ? "before Step 1" : `at Step ${r.interventionAt}`}`,
  ];
  for (const x of r.steps) {
    out.push(x.kind === "hint" ? `  - Asked for a hint${x.n ? ` after Step ${x.n}` : ""} (${fmtDuration(x.ms)})`
      : `  - Step ${x.n}: ${STATUS_LABEL[x.status]}${x.stage ? ` · ${STAGE_TEXT[x.stage]}` : ""} (${fmtDuration(x.ms)})`);
  }
  return out;
}
