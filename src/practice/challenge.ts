// Share-a-replay links. They carry a built-in problem's id and three small counts, never text the student typed, a name, or a photo.
import type { Replay } from "./replay.ts";

export type Challenge = { p: string | null; steps: number; hints: number; fixes: number; solved: boolean };
const B64 = /^[A-Za-z0-9_-]{1,200}$/;
const clamp = (n: unknown, max: number): number => (Number.isInteger(n) && (n as number) >= 0 ? Math.min(max, n as number) : 0);

export function fromReplay(r: Replay, problemId: string | null, solved: boolean): Challenge {
  const steps = r.steps.filter((x) => x.kind === "step").length;
  const hints = r.steps.filter((x) => x.stage >= 2 || x.kind === "hint").length;
  return { p: problemId, steps: clamp(steps, 99), hints: clamp(hints, 99), fixes: clamp(r.selfCorrections, 99), solved };
}

export function encodeChallenge(c: Challenge): string {
  const json = JSON.stringify({ p: c.p, s: c.steps, h: c.hints, f: c.fixes, d: c.solved ? 1 : 0 });
  return btoa(json).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Strict: unknown ids, odd shapes and oversized input all return null. `known` is the list of built-in problem ids. */
export function decodeChallenge(raw: string | null | undefined, known: readonly string[]): Challenge | null {
  if (!raw || !B64.test(raw)) return null;
  try {
    const j = JSON.parse(atob(raw.replace(/-/g, "+").replace(/_/g, "/")));
    if (!j || typeof j !== "object") return null;
    if (j.p !== null && !(typeof j.p === "string" && known.includes(j.p))) return null;
    return { p: j.p, steps: clamp(j.s, 99), hints: clamp(j.h, 99), fixes: clamp(j.f, 99), solved: j.d === 1 };
  } catch { return null; }
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
/** "Solved in 3 steps • 0 hints needed • 1 self-correction" */
export function challengeText(c: Challenge): string {
  return `${c.solved ? "Solved in" : "Worked"} ${plural(c.steps, "step")} • ${plural(c.hints, "hint")} needed • ${plural(c.fixes, "self-correction")}`;
}

export const challengeUrl = (origin: string, c: Challenge): string => `${origin}/practice?challenge=${encodeChallenge(c)}`;
