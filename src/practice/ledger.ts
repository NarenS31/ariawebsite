import type { Stage } from "./ladder.ts";
import type { Status, StepRec } from "./replay.ts";

export type Entry = {
  kind: "step" | "hint"; n: number; text: string; img?: string; status: Status; stage: 0 | Stage; ms: number;
  message: string; question?: string; example?: string; source?: string; checkedBy?: string; risk?: number; tau?: number;
};

/** Consecutive wrong steps at the end of the ledger (a right step resets it). */
export const stallsIn = (e: Entry[]): number => { let k = 0; for (let i = e.length - 1; i >= 0; i--) { if (e[i].kind === "hint") continue; if (e[i].status !== "check") break; k++; } return k; };
/** Guiding questions already given on this problem (rule cues, line checks, twins, and hints the student asked for). */
export const nudgesIn = (e: Entry[]): number => e.filter((x) => x.stage >= 2).length;
export const stepCount = (e: Entry[]): number => e.filter((x) => x.kind === "step").length;
export const toRecs = (e: Entry[]): StepRec[] => e.map((x) => ({ kind: x.kind, n: x.n, status: x.status, stage: x.stage, ms: x.ms }));

type Reply = { kind: string; message?: string; question?: string; example?: string; source?: string; checkedBy?: string; stage?: number; risk?: number; tau?: number };
/** Turn a /api/tutor reply into a ledger row. Right = valid; wrong (held or questioned) = check; unreadable or partial = needs next step. */
export function entryFrom(j: Reply, o: { ask: boolean; text: string; img?: string; ms: number; n: number }): Entry {
  const stage = (j.stage ?? 0) as 0 | Stage;
  const status: Status = o.ask ? "next" : j.kind === "right" ? "valid" : j.kind === "held" || j.kind === "question" ? "check" : "next";
  return { kind: o.ask ? "hint" : "step", n: o.n, text: o.text, img: o.img, status, stage, ms: o.ms, message: j.message ?? "", question: j.question, example: j.example, source: j.source, checkedBy: j.checkedBy, risk: j.risk, tau: j.tau };
}
