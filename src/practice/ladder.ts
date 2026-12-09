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

export const STAGE_RULES: Record<2 | 3 | 4, string> = {
  2: "Stage 2, rule cue: in \"question\", ask one question that names the mathematical property, rule or theorem the student needs, without using any digits. Leave \"example\" empty.",
  3: "Stage 3, line check: in \"question\", point at the exact step or term in the student's work where the derivation went off (cite typed steps as \"Step N\" from the numbered list, or describe the term in the image) and ask one question about it. Do not say what the correct step is. Leave \"example\" empty.",
  4: "Stage 4, twin example: in \"example\", write a brand-new, simpler worked example of the same technique using completely different numbers (2 to 4 short plain-text lines, never the student's numbers). In \"question\", ask one question that asks the student to apply the same pattern to their own problem, using no digits. Never solve or restate the student's problem. In \"seen\", list every number you can read in the problem or work images.",
};
