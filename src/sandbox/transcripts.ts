// Three scripted sessions. Each opportunity is one problem's first attempt (the unit the frozen policy was fit on).
// The answers are typed exactly as a student might; verdicts are computed by the same checker the study uses, not hard-coded.
// These are illustrations, not recorded students.
import problems from "../study/problems.json";
import type { Problem } from "../study/check";

export type Step = { problemId: string; right: boolean; pauseMs: number };
export type Transcript = { id: string; title: string; blurb: string; steps: Step[] };

export const BANK = problems as Problem[];

export const TRANSCRIPTS: Transcript[] = [
  {
    id: "slips",
    title: "Early slips, then steady",
    blurb: "Two wrong first tries in seven problems, each followed by a clean run. Risk stays low.",
    steps: [
      { problemId: "alg-02", right: true, pauseMs: 6200 }, { problemId: "alg-03", right: true, pauseMs: 5100 },
      { problemId: "trig-04", right: false, pauseMs: 14800 }, { problemId: "calc-01", right: true, pauseMs: 9800 },
      { problemId: "alg-05", right: true, pauseMs: 7400 }, { problemId: "calc-06", right: false, pauseMs: 18300 },
      { problemId: "calc-07", right: true, pauseMs: 8100 },
    ],
  },
  {
    id: "stall",
    title: "Flailing, then a real stall",
    blurb: "Repeated wrong first tries. Watch the gate hold back, then step in once risk crosses the bar.",
    steps: [
      { problemId: "alg-01", right: false, pauseMs: 11200 }, { problemId: "alg-02", right: true, pauseMs: 7000 },
      { problemId: "trig-04", right: false, pauseMs: 21000 }, { problemId: "calc-01", right: false, pauseMs: 16500 },
      { problemId: "alg-05", right: true, pauseMs: 12600 }, { problemId: "calc-06", right: false, pauseMs: 24000 },
      { problemId: "calc-02", right: false, pauseMs: 27500 }, { problemId: "calc-07", right: false, pauseMs: 30100 },
    ],
  },
  {
    id: "recovers",
    title: "Two wrong in a row, recovers alone",
    blurb: "A short bad patch that resolves without help. Speaking early would have interrupted a recovery.",
    steps: [
      { problemId: "alg-02", right: true, pauseMs: 5300 }, { problemId: "alg-03", right: true, pauseMs: 4900 },
      { problemId: "trig-04", right: false, pauseMs: 15700 }, { problemId: "calc-01", right: false, pauseMs: 13400 },
      { problemId: "alg-05", right: true, pauseMs: 9100 }, { problemId: "calc-07", right: true, pauseMs: 6800 },
      { problemId: "trig-01", right: true, pauseMs: 5600 },
    ],
  },
];

export function answerFor(step: Step): { problem: Problem; answer: string } {
  const problem = BANK.find((p) => p.id === step.problemId)!;
  return { problem, answer: step.right ? problem.fixtures.correct : problem.fixtures.wrong };
}
