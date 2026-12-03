// Regression check for client-side answer verification: all 30 SymPy-verified problems.
// Correct and unsimplified fixtures must be accepted, the authored wrong answer rejected, and obvious junk must not parse as correct.
import { readFileSync } from "node:fs";
import { checkAnswer } from "../src/study/check.ts";

const problems = JSON.parse(readFileSync(new URL("../src/study/problems.json", import.meta.url), "utf8"));
const bad = [];
let n = 0;
for (const p of problems) {
  const exp = (label, text, want) => { n++; const got = checkAnswer(p, text); if (!want.includes(got)) bad.push(`${p.id} ${label} ${JSON.stringify(text)} -> ${got}, wanted ${want}`); };
  exp("correct", p.fixtures.correct, ["correct"]);
  exp("unsimplified", p.fixtures.unsimplified, ["correct"]);
  exp("wrong", p.fixtures.wrong, ["wrong", "partial"]);
  exp("prefix", "My answer is " + p.fixtures.correct, ["correct"]);
  exp("empty", "  ", ["unparsed"]);
  exp("junk", "banana + )", ["unparsed"]);
  if (p.kind === "expr") {
    exp("negated", "-(" + p.ref + ")", p.ref === "0" ? ["correct"] : ["wrong"]);
    if (p.modConst) exp("with +C", p.fixtures.correct + " + C", ["correct"]);
  } else if (p.roots.length === 2) exp("one root only", "x = " + p.roots[0], ["partial"]);
}
if (bad.length) { console.error(`ANSWER CHECK FAILED (${bad.length} of ${n}):\n` + bad.join("\n")); process.exit(1); }
console.log(`answer check OK: ${problems.length} problems, ${n} cases`);
