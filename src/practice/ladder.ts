// The four-stage hint ladder. Pure, so it is tested directly. The timing rule decides whether to speak at all on a first wrong try;
// after that, how far up the ladder we go depends on how many tries have failed and how many nudges were already given.
export type Stage = 1 | 2 | 3 | 4;

export const STAGE_NAME: Record<Stage, string> = {
  1: "Productive Struggle — Hints Held",
  2: "Rule cue",
  3: "Pinpoint check",
  4: "Twin example",
};

/** Stage for a wrong step. `fails` counts failed tries on this problem including the current one; `nudges` counts questions already given on it. */
export function stageFor(o: { fails: number; speak: boolean; risk: number; tau: number; nudges: number }): Stage {
  if (o.fails >= 3) return 4;                              // persistent stall: stop asking and show a parallel example
  if (o.fails <= 1 && !o.speak) return 1;                   // risk below the threshold on a first wrong try: stay quiet
  return o.nudges === 0 && o.risk < o.tau ? 2 : 3;          // first nudge names the rule; a high-risk student or a second nudge gets a line-specific check
}

/** The student asked for help: climb one rung per request, and jump to the twin once three tries have failed. */
export function stageForAsk(stalls: number, nudges: number): Stage {
  if (stalls >= 3 || nudges >= 2) return 4;
  return nudges === 0 ? 2 : 3;
}

export const CLOSING = "Now try applying that same pattern to your step.";

// Wording for the live models. Short, warm and plain; the output guard in core.ts still checks every reply.
export const STAGE_RULES: Record<2 | 3 | 4, string> = {
  2: "Stage 2, rule cue. Write one or two short, friendly sentences in \"question\", the last ending in a question mark. Name the exact property or theorem in plain words (for example \"the distributive property\"), then ask one short check-in question about whether it applies. No digits. No praise filler. Leave \"example\" empty.",
  3: "Stage 3, line check. Write one or two short, friendly sentences in \"question\", the last ending in a question mark. Point at the exact place the work went off: cite \"Step N\" from the numbered list, or name the specific sign or term in the image. Say what looks different, never what the corrected expression is. Leave \"example\" empty.",
  4: "Stage 4, twin example. Put exactly two short lines in \"example\": line 1 states a brand-new, simpler problem of the same type with completely fresh numbers (none from the student's problem or work); line 2 shows the key move on it and its result. Plain text, no preamble. Leave \"question\" empty. In \"seen\", list every number you can read in the problem or work images.",
};
