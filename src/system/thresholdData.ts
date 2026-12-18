import { bktSweep } from "../v2/frontierData";

/* Shared by Figure 1b's React shell (Threshold3D.tsx) and its WebGL scene (threshold3dScene.ts). */
export const X_MAX = 3; // hints given per student
export const Y_MAX = 60; // missed help, percent (Figure 1's range)
/** One row per 0.01 of the threshold, 0.00 to 1.00: [tau, hints per student, missed help in percent]. */
export const ROWS = bktSweep.slice(0, 101);

// Baselines, with the short names drawn in Figure 1 and one marker shape each.
export const BASE_LABEL: Record<string, string> = {
  always: "Always help",
  n2: "Two wrong in a row, tuned",
  n3: "Three wrong, untuned",
  random: "Random, same rate",
  pfa: "PFA threshold",
  head: "Risk head",
};
export const BASE_KEYS = ["always", "n2", "n3", "random", "pfa", "head"] as const;
export type Glyph = "disc" | "square" | "squareHollow" | "cross" | "ring" | "diamond";
export const BASE_GLYPH: Record<string, Glyph> = { always: "disc", n2: "square", n3: "squareHollow", random: "cross", pfa: "ring", head: "diamond" };
