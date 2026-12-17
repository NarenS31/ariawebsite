// The audit chart and the caption on the homepage must tell the same story.
import { readFileSync } from "node:fs";
const svg = readFileSync(new URL("../public/audit-results.svg", import.meta.url), "utf8");
const cap = readFileSync(new URL("../src/sandbox/AuditFigure.tsx", import.meta.url), "utf8");
const need = ["15.9%", "0.8%", "300", "43.9%", "3.4%"];
for (const n of need) {
  if (!svg.includes(n)) { console.error(`audit-results.svg does not contain ${n}`); process.exit(1); }
}
for (const n of ["15.9%", "0.8%", "300", "43.9%", "3.4%", "20 of the 30-problem bank", "no claim that it improves learning"]) {
  if (!cap.includes(n)) { console.error(`AuditFigure caption does not contain ${n}`); process.exit(1); }
}
// The pool is 20 of the 30 bank problems (n_problems_in_pool in ~/aria benchmark/results/audit-results.json); chart and caption say so.
if (!svg.includes("20 of the 30-problem bank")) { console.error("audit-results.svg must say 20 of the 30-problem bank"); process.exit(1); }
if (!/simulated/i.test(svg) || !/no classroom efficacy claims/i.test(svg)) { console.error("chart is missing its honesty footnote"); process.exit(1); }
// The phone version of the chart (public/audit-results-narrow.svg) must say the same things.
const narrow = readFileSync(new URL("../public/audit-results-narrow.svg", import.meta.url), "utf8");
for (const n of [...need, "20 of the 30-problem bank"]) {
  if (!narrow.includes(n)) { console.error(`audit-results-narrow.svg does not contain ${n}`); process.exit(1); }
}
if (!/simulated/i.test(narrow) || !/no classroom efficacy claims/i.test(narrow)) { console.error("phone chart is missing its honesty footnote"); process.exit(1); }
console.log("audit figure OK");
